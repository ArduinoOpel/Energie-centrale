"""Private Home Assistant ingress and local battery controller."""
import datetime as dt
import signal
from engine.runtime import Controller
from engine.phase_history import PhaseHistory
import json, logging, mimetypes, os, pathlib, re, threading, time
import urllib.parse, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
WEB=pathlib.Path(__file__).parent/'web'
TOKEN=os.environ.get('SUPERVISOR_TOKEN','')
BASE='http://supervisor/core/api'
IDS=set(json.loads((WEB/'entities.json').read_text()))
PREFIXES=('sensor.esp32_p1_meter_','sensor.elektrameter_','sensor.energie_balans_','sensor.energiecentrale_', 'sensor.daikin_altherma_4_', 'sensor.warmtepomp_regeling_', 'sensor.thuisaccu_', 'sensor.abl_emh1_', 'weather.')
LOG=logging.getLogger('energiecentrale')
LOCK=threading.RLock()
CACHE={'states':{},'online':False,'updated':0,'last_attempt':0}
FORECAST={}
CONTROLLER=None
PHASE_HISTORY=None
def allowed(eid):
    return isinstance(eid,str) and bool(re.fullmatch(r'[a-z][a-z0-9_]*\.[a-z0-9_]+',eid)) and (eid in IDS or eid.startswith(PREFIXES))
def ha(path,data=None,timeout=10):
    if not TOKEN:raise RuntimeError('Geen Supervisor-token')
    req=urllib.request.Request(BASE+path,data=None if data is None else json.dumps(data).encode(),headers={'Authorization':'Bearer '+TOKEN,'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=timeout) as f:return json.load(f)
def states():
    with LOCK:
        now=time.monotonic()
        if now-CACHE['last_attempt']>=0.9:
            CACHE['last_attempt']=now
            try:
                CACHE['states']={s['entity_id']:s for s in ha('/states') if allowed(s.get('entity_id'))}
                CACHE['online']=True;CACHE['updated']=time.time()
            except Exception:
                CACHE['online']=False
        return {'states':{**CACHE['states'],**(CONTROLLER.snapshot() if CONTROLLER else {}),**(PHASE_HISTORY.snapshot(CACHE['states'] if CACHE['online'] else {}) if PHASE_HISTORY else {})},'online':CACHE['online'],'updated':CACHE['updated']}
def forecast(eid,kind):
    if not allowed(eid) or not eid.startswith('weather.') or kind not in ('daily','hourly'):raise ValueError('Ongeldige weersaanvraag')
    key=(eid,kind)
    with LOCK:
        found=FORECAST.get(key)
        if found and time.time()-found[0]<1800:return found[1]
    result=ha('/services/weather/get_forecasts?return_response',{'entity_id':eid,'type':kind})
    response=result.get('service_response',result)
    with LOCK:FORECAST[key]=(time.time(),response)
    return response
def history(path):
    # Only relevant entities, capped time window. Preserve original day baseline calculation.
    url=urllib.parse.urlsplit(path)
    if not url.path.startswith('history/period/'):raise ValueError('Ongeldige historie')
    start=urllib.parse.unquote(url.path[len('history/period/'):])
    q=urllib.parse.parse_qs(url.query)
    ids=q.get('filter_entity_id',[''])[0].split(',')
    if not ids or len(ids)>6 or any(not allowed(e) for e in ids):raise ValueError('Ongeldige entiteit')
    end=q.get('end_time',[''])[0]
    a=dt.datetime.fromisoformat(start.replace('Z','+00:00'));b=dt.datetime.fromisoformat(end.replace('Z','+00:00'))
    if a.tzinfo is None or b.tzinfo is None or b<a or b-a>dt.timedelta(days=7):raise ValueError('Ongeldige periode')
    return ha('/history/period/'+urllib.parse.quote(a.isoformat(),safe='')+'?'+urllib.parse.urlencode({'filter_entity_id':','.join(ids),'end_time':b.isoformat(),'minimal_response':'','no_attributes':''}))
def service(domain,action,params):
    if not isinstance(params,dict):raise ValueError('Ongeldige bediening')
    if CONTROLLER and (domain=='energie_balans' or str(params.get('entity_id','')).startswith(domain+'.energie_balans_')):
        if CONTROLLER.running or CONTROLLER.pending_restart or CONTROLLER.data['active']:
            return CONTROLLER.command(domain,action,params)
    # Explicit allowlist for the existing dashboard, no arbitrary HA services.
    if domain=='energie_balans' and action=='accu_bedrijf':
        if set(params)!={'accu','modus'} or type(params['accu']) is not int or params['accu'] not in (1,2,3) or params['modus'] not in ('auto','charge','standby','discharge'):raise ValueError('Ongeldige accumodus')
    else:
        eid=params.get('entity_id')
        if not isinstance(eid,str) or eid not in IDS or not eid.startswith(domain+'.'):raise ValueError('Entiteit niet toegestaan')
        if domain=='number' and action=='set_value':
            if set(params)!={'entity_id','value'} or type(params['value']) not in (int,float):raise ValueError('Ongeldige waarde')
            live=ha('/states/'+eid)
            attrs=live.get('attributes',{});v=params['value']
            lo,hi,step=float(attrs['min']),float(attrs['max']),float(attrs['step'])
            if live.get('state') in ('unknown','unavailable') or not lo<=v<=hi or step<=0 or abs((v-lo)/step-round((v-lo)/step))>1e-5:raise ValueError('Waarde buiten toegestaan bereik')
        elif domain=='switch' and action in ('turn_on','turn_off') and eid=='switch.abl_emh1_abl_laadpaal_ingeschakeld' and set(params)=={'entity_id'}:pass
        elif domain=='button' and action=='press' and set(params)=={'entity_id'}:pass
        else:raise ValueError('Deze bediening is niet toegestaan')
    ha('/services/'+domain+'/'+action,params)
    with LOCK:CACHE['last_attempt']=0
    return {'ok':True}
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def allowed(self):return self.client_address[0]=='172.30.32.2'
    def send(self,status,data,mime='application/json',cache='no-store'):
        if not isinstance(data,bytes):data=json.dumps(data,ensure_ascii=False).encode()
        self.send_response(status);self.send_header('Content-Type',mime);self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control',cache);self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Security-Policy',"default-src 'self';script-src 'self';style-src 'self' 'unsafe-inline';img-src 'self' data: blob: https://*.tile.openstreetmap.org https://*.basemaps.cartocdn.com;connect-src 'self';object-src 'none';base-uri 'self';form-action 'none'")
        self.end_headers()
        try:self.wfile.write(data)
        except (BrokenPipeError,ConnectionResetError):pass
    def do_GET(self):
        if not self.allowed():return self.send(403,{'error':'Alleen HA Ingress'})
        url=urllib.parse.urlsplit(self.path);p=url.path.lstrip('/');q=urllib.parse.parse_qs(url.query)
        try:
            if p=='api/states':return self.send(200,states())
            if p=='api/forecast':return self.send(200,forecast(q.get('entity',[''])[0],q.get('type',['daily'])[0]))
            if p=='api/history':return self.send(200,history(q.get('route',[''])[0]))
            if p=='api/phase_history':
                if PHASE_HISTORY is None:return self.send(503,{'error':'Fasehistorie nog niet beschikbaar'})
                return self.send(200,PHASE_HISTORY.history(q.get('phase',[''])[0],q.get('period',['24h'])[0]))
            p=p or 'index.html'
            if not (p in ('index.html','app.js','overview_power.js','drawing.js','patch.js','style.css','config.json','overview.css','battery.css','batteryDetails.css','technical.css','technicalHeader.css','central-bar.js','central-bar.css') or re.fullmatch(r'asset_[a-f0-9]{16}\.(png|svg|webp)',p)):return self.send(404,{'error':'Niet gevonden'})
            f=WEB/p
            if not f.is_file():return self.send(404,{'error':'Niet gevonden'})
            # Only content-addressed image assets may be cached; live values and code never are.
            cache='private, max-age=31536000, immutable' if re.fullmatch(r'asset_[a-f0-9]{16}\.(png|svg|webp)',p) else 'no-store'
            return self.send(200,f.read_bytes(),mimetypes.guess_type(p)[0] or 'application/octet-stream',cache)
        except ValueError as e:self.send(400,{'error':str(e)})
        except Exception as e:
            LOG.warning('HA-aanvraag mislukt: %s',type(e).__name__);self.send(502,{'error':'Home Assistant tijdelijk niet bereikbaar'})
    def do_POST(self):
        if not self.allowed() or self.path!='/api/service' or self.headers.get('X-Energy-Request')!='1' or not self.headers.get('Content-Type','').startswith('application/json'):return self.send(403,{'error':'Ongeldige aanvraag'})
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=4096:raise ValueError('Ongeldige grootte')
            r=json.loads(self.rfile.read(n))
            self.send(200,service(r.get('domain'),r.get('action'),r.get('data')))
        except (ValueError,TypeError,KeyError,AttributeError) as e:self.send(400,{'error':str(e)})
        except Exception as e:LOG.warning('HA-bediening mislukt: %s',type(e).__name__);self.send(502,{'error':'Bediening niet bevestigd'})
if __name__=='__main__':
    logging.basicConfig(level=logging.INFO,format='%(asctime)s %(levelname)s %(message)s')
    LOG.info('Energiecentrale 2.0.19 - Ingress op 8099')
    CONTROLLER=Controller(ha)
    try:PHASE_HISTORY=PhaseHistory(CONTROLLER,ha)
    except Exception:LOG.exception('Fasehistorie kon niet starten')
    def shutdown(*_):
        CONTROLLER.stop()
        if PHASE_HISTORY:
            try:PHASE_HISTORY.close()
            except Exception:LOG.exception('Fasehistorie kon niet worden opgeslagen')
        raise SystemExit(0)
    signal.signal(signal.SIGTERM,shutdown)
    signal.signal(signal.SIGINT,shutdown)
    ThreadingHTTPServer(('0.0.0.0',8099),Handler).serve_forever()
