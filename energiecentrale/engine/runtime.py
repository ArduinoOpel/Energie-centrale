"""Standalone adapter for the supplied Energie_balans 1.3.28 engine."""
from __future__ import annotations
import asyncio
import datetime as dt
import json
import logging
import math
import os
import threading
import time
import urllib.request
from pathlib import Path
from types import SimpleNamespace
from copy import deepcopy
from modbus_connection import ModbusTcpParams
from modbus_connection.pymodbus import ModbusConnection
from .const import MODELS
from .configuration import defaults as config_defaults, validate_config, configured_phase, infer_extra, EV_KEYS, PV_KEYS, EXTRA_KEYS, validate_phase
from .settings import defaults as setting_defaults, SETTINGS, valid_value
from .daily_meters import DailyMeters, defaults as daily_defaults, validate as validate_daily
from .catalog import DESCRIPTIONS, required_fields, DASHBOARD_KEYS
from .regulator import Phase, HomeAssistantError, read_w
from .export_policy import allocate, local_target

LOG=logging.getLogger("energiecentrale.regeling")
DATA=Path("/data/energiecentrale_config.json")
CONFIG_ROOT=Path("/homeassistant")
OPTIONS=Path("/data/options.json")
LEGACY_DOMAINS={"energie_balans","accu_balans","marstek_modbus"}


def default_config():
    cfg=config_defaults()
    # Stable original battery slots, not the physical phase order.
    for i,physical in enumerate((2,1,3),1):
        row=cfg["fasen"][i-1]
        row.update(accu_naam=f"Accu {i}",p1_afname=f"sensor.esp32_p1_meter_afname_l{physical}",
                   p1_teruglevering=f"sensor.esp32_p1_meter_teruglevering_l{physical}",
                   accumeter=f"sensor.thuisaccu_{i}_actief_vermogen")
        row["meter_extra"]={k:infer_extra(row["accumeter"],k) for k in EXTRA_KEYS}
    # These are suggestions only; existing local integration data takes precedence.
    for i,key in enumerate(EV_KEYS,1):
        cfg[key]=f"sensor.elektrameter_laadpaal_actief_vermogen_l{i}"
    return {"config":cfg,"settings":setting_defaults(),"active":False,
            "mqtt_discovery":True,"mqtt":{"host":"","port":1883,"username":"","password":"","tls":False},"extra_diagnostics":False,
            "dagtellers":daily_defaults(),"manual":[{"charge":2500,"discharge":2500} for _ in range(3)]}


def entries():
    path=CONFIG_ROOT/".storage"/"core.config_entries"
    payload=json.loads(path.read_text(encoding="utf-8"))
    return payload["data"]["entries"]


def legacy_off():
    # Fail closed on missing file, unexpected content or an enabled controller.
    try:
        return not any(e.get("domain") in LEGACY_DOMAINS and not e.get("disabled_by") for e in entries())
    except Exception:
        return False


def import_existing():
    data=default_config()
    found=[e for e in entries() if e.get("domain") in ("energie_balans","accu_balans")
           and isinstance(e.get("data",{}).get("fasen"),list)]
    if len(found)!=1:
        return data,False
    src=found[0]["data"]
    cfg=data["config"]
    for k in ("laadpaalmeter","zonnepanelen_totaal",*EV_KEYS,*PV_KEYS,"koppelingen_bevestigd"):
        if k in src:cfg[k]=deepcopy(src[k])
    if len(src["fasen"])!=3:raise ValueError("Oude configuratie bevat geen drie apparaten")
    for row,old in zip(cfg["fasen"],src["fasen"]):
        for key in tuple(row):
            if key in old:row[key]=deepcopy(old[key])
    # Read only exact regulator settings from RestoreNumber, never export other data.
    try:
        rs=json.loads((CONFIG_ROOT/".storage"/"core.restore_state").read_text(encoding="utf-8"))
        for item in rs["data"]:
            st=item.get("state",{})
            eid=st.get("entity_id","")
            prefix="number.energie_balans_instelling_"
            if eid.startswith(prefix):
                key=eid[len(prefix):]
                if key in SETTINGS:
                    v=valid_value(key,st.get("state"))
                    if v is not None:data["settings"][key]=v
            for i in range(1,4):
                for mode in ("charge","discharge"):
                    if eid==f"number.energie_balans_fase_{i}_manual_{mode}_power":
                        v=float(st.get("state"))
                        if math.isfinite(v) and 50<=v<=2500 and v%50==0:data["manual"][i-1][mode]=int(v)
    except (OSError,ValueError,TypeError,KeyError):
        pass
    return data,True


def save_data(data):
    DATA.parent.mkdir(parents=True,exist_ok=True)
    tmp=DATA.with_name(DATA.name+"."+str(threading.get_ident())+".tmp")
    with tmp.open("w",encoding="utf-8") as f:
        json.dump(data,f,ensure_ascii=False,indent=2)
        f.flush();os.fsync(f.fileno())
    os.chmod(tmp,0o600)
    os.replace(tmp,DATA)


def previous_data():
    if DATA.exists():
        data=json.loads(DATA.read_text(encoding="utf-8"))
        if len(data.get("config",{}).get("fasen",[]))==3 and all(row.get("host") for row in data["config"]["fasen"]):
            return data,True
        # A previous incomplete import may be retried if the integration is still present.
        try:
            old,found=import_existing()
            if found and all(row.get("host") for row in old["config"]["fasen"]):
                return old,True
        except Exception:
            pass
        return data,True
    try:
        return import_existing()
    except Exception:
        return default_config(),False


def to_options(data):
    template=default_config()
    cfg=data["config"]
    opts={"importeer_bestaande_configuratie":False}
    for key in ("active","mqtt_discovery","extra_diagnostics"):
        opts[key]=bool(data.get(key,template[key]))
    opts["mqtt"]={**template["mqtt"],**(data.get("mqtt") or {})}
    opts["dagtellers"]={**template["dagtellers"],**(data.get("dagtellers") or {})}
    for key,default in template["config"].items():
        if key!="fasen":opts[key]=cfg.get(key,default)
    for i,(base,row) in enumerate(zip(template["config"]["fasen"],cfg["fasen"]),1):
        opts["accu_"+str(i)]={key:deepcopy(row.get(key,value)) for key,value in base.items()}
        group=opts["accu_"+str(i)]
        group["meter_extra"]={k:str((row.get("meter_extra") or {}).get(k,v) or "") for k,v in base["meter_extra"].items()}
        for key,value in base.items():
            if isinstance(value,str):group[key]=str(group[key] or "")
    for key,spec in SETTINGS.items():
        value=valid_value(key,data.get("settings",{}).get(key,spec.default))
        if value is None:value=spec.default
        opts[key]=float(value) if key=="readback_eerste_wachttijd" else int(value)
    return opts


def from_options(opts,previous):
    data=default_config()
    for key in ("active","mqtt_discovery","extra_diagnostics"):
        data[key]=opts.get(key,data[key])
    data["mqtt"]={**data["mqtt"],**(opts.get("mqtt") or {})}
    data["dagtellers"]={**data["dagtellers"],**(opts.get("dagtellers") or {})}
    for key in data["config"]:
        if key!="fasen" and key in opts:data["config"][key]=opts[key]
    for i,row in enumerate(data["config"]["fasen"],1):
        supplied=opts.get("accu_"+str(i),{})
        for key in row:
            if key in supplied:row[key]=deepcopy(supplied[key])
    for key in SETTINGS:
        if key in opts:data["settings"][key]=opts[key]
    clean=validate_input(data)
    clean["manual"]=deepcopy(previous.get("manual",clean["manual"]))
    return clean


def persist_options(opts):
    req=urllib.request.Request("http://supervisor/addons/self/options",
        data=json.dumps({"options":opts}).encode(),
        headers={"Authorization":"Bearer "+os.environ["SUPERVISOR_TOKEN"],"Content-Type":"application/json"},
        method="POST")
    with urllib.request.urlopen(req,timeout=10) as response:
        result=json.load(response)
    if result.get("result")!="ok":raise RuntimeError("Supervisor heeft de import niet bevestigd")


def live_settings(data,ha):
    if ha is None:return
    try:rows=ha('/states')
    except Exception:return
    for st in rows:
        eid=st.get('entity_id','');prefix='number.energie_balans_instelling_'
        if eid.startswith(prefix):
            key=eid[len(prefix):]
            if key in SETTINGS:
                val=valid_value(key,st.get('state'))
                if val is not None:data['settings'][key]=val
        for i in range(1,4):
            for mode in ('charge','discharge'):
                if eid==f'number.energie_balans_fase_{i}_manual_{mode}_power':
                    try:
                        val=float(st.get('state'))
                        if math.isfinite(val) and 50<=val<=2500 and val%50==0:data['manual'][i-1][mode]=int(val)
                    except (ValueError,TypeError):pass


def load_data(ha=None):
    # The Supervisor options are now authoritative. Old JSON is only a local
    # migration source and storage for the existing manual power sliders.
    try:
        previous,found=previous_data()
    except Exception:
        previous,found=default_config(),False
    try:
        opts=json.loads(OPTIONS.read_text(encoding="utf-8"))
        if opts.get("importeer_bestaande_configuratie",True):
            if found:
                if not previous.get("active") and not legacy_off():live_settings(previous,ha)
                new_mqtt=opts.get("mqtt") or {}
                new_daily=opts.get("dagtellers") or {}
                opts=to_options(previous)
                if new_mqtt.get("host"):opts["mqtt"]=new_mqtt
                if new_daily:opts["dagtellers"]=new_daily
            else:
                opts=dict(opts,importeer_bestaande_configuratie=False)
            # Never reactivate an unverified legacy configuration.
            if opts.get("active") and not legacy_off():
                opts["active"]=False
            try:
                data=from_options(opts,previous)
            except ValueError:
                opts["active"]=False
                data=from_options(opts,previous)
            persist_options(opts)
            LOG.info("Configuratie lokaal overgenomen in het Home Assistant app-tabblad")
            save_data(data)
            return data,found
        data=from_options(opts,previous)
        save_data(data)
        return data,False
    except Exception as exc:
        # Keep dashboard available and never start writes on failed validation
        # or migration; the prior local settings remain intact for retry.
        LOG.error("Add-onconfiguratie niet toegepast (%s). Controleer het tabblad Configuratie.",type(exc).__name__)
        data=deepcopy(previous)
        data["active"]=False
        return data,False


def validated(data):
    cfg=validate_config(data["config"])
    if not all(cfg.get(k) for k in EV_KEYS):
        raise ValueError("Alle drie fysieke laadpaalfasemeters zijn verplicht")
    if {configured_phase(row) for row in cfg["fasen"]}!={"L1","L2","L3"}:
        raise ValueError("Elke fysieke P1-fase moet precies eenmaal gekoppeld zijn")
    return cfg


def validate_input(data):
    if not isinstance(data,dict):raise ValueError("Ongeldige configuratie")
    clean=default_config()
    cfg=data.get("config")
    if not isinstance(cfg,dict):raise ValueError("Ongeldige gegevens")
    for k in clean["config"]:
        if k!="fasen" and k in cfg:clean["config"][k]=cfg[k]
    if not isinstance(cfg.get("fasen"),list) or len(cfg["fasen"])!=3:
        raise ValueError("Configureer precies drie accu's")
    for dst,src in zip(clean["config"]["fasen"],cfg["fasen"]):
        if not isinstance(src,dict):raise ValueError("Ongeldige accuconfiguratie")
        for key in dst:
            if key in src:dst[key]=deepcopy(src[key])
    for key in SETTINGS:
        v=valid_value(key,data.get("settings",{}).get(key,clean["settings"][key]))
        if v is None:raise ValueError("Ongeldige regelinstelling: "+key)
        clean["settings"][key]=v
    for key in ("active","mqtt_discovery","extra_diagnostics"):
        clean[key]=data.get(key) is True
    mqtt_cfg=data.get("mqtt") or {}
    if not isinstance(mqtt_cfg,dict):raise ValueError("Ongeldige MQTT-configuratie")
    for k in ("host","username","password"):
        v=mqtt_cfg.get(k,"") or ""
        if not isinstance(v,str):raise ValueError("Ongeldige MQTT-configuratie")
        clean["mqtt"][k]=v.strip() if k=="host" else v
    port=mqtt_cfg.get("port",1883)
    if type(port) is not int or not 1<=port<=65535:raise ValueError("Ongeldige MQTT-poort")
    clean["mqtt"]["port"]=port
    clean["mqtt"]["tls"]=mqtt_cfg.get("tls") is True
    clean["dagtellers"]=validate_daily(data.get("dagtellers",daily_defaults()))
    clean["config"]["koppelingen_bevestigd"]=cfg.get("koppelingen_bevestigd") is True
    if clean["active"]:
        validated(clean)
    if clean["active"] and (not clean["config"]["koppelingen_bevestigd"] or not legacy_off()):
        raise ValueError("Bevestig de koppelingen en schakel de oude accu-integraties eerst uit")
    return clean


class HassStates:
    def __init__(self):
        self.states={}
        self.online=False
    def update(self,rows):
        def stamp(v):
            return dt.datetime.fromisoformat(v.replace("Z","+00:00"))
        result={}
        for r in rows:
            try:
                last=stamp(r["last_updated"])
                reported=stamp(r["last_reported"]) if r.get("last_reported") else last
                result[r["entity_id"]]=SimpleNamespace(state=r["state"],attributes=r.get("attributes",{}),
                    last_updated=last,last_reported=reported)
            except (ValueError,TypeError,KeyError):
                continue
        self.states=result;self.online=True


class Coordinator:
    def __init__(self,owner,device,row,extra):
        self.owner=owner;self.device=device;self.row=row
        self.failed=set();self.last_update_success=False
        self.control_updated_at=0;self.battery_updated_at=0
        self.last_poll={};self.descriptions={}
        needed={}
        for domain,fn in DESCRIPTIONS.items():
            for d in fn(device):
                if domain=="button":continue
                if not (extra or d.entity_registry_enabled_default or d.key in DASHBOARD_KEYS):continue
                self.descriptions[(domain,d.key)]=d
                for comp,field in required_fields(d):
                    needed.setdefault(comp,set()).add(field)
        # Required by safety logic, even if not a dashboard entity.
        required={"control":{"force_mode","rs485_control_mode","set_charge_power","set_discharge_power","max_charge_power","max_discharge_power","discharging_cutoff_capacity"},"battery":{"battery_soc","pack_protection_2"}}
        for comp,fields in required.items():
            obj=getattr(device,comp)
            needed.setdefault(comp,set()).update(f for f in fields if f in type(obj).declared_fields)
        for comp,fields in needed.items():
            obj=getattr(device,comp,None)
            if obj:
                obj.restrict_fields(fields & set(type(obj).declared_fields))
        self.fast=tuple(dict.fromkeys(c for c in device.FAST if c in needed))
        self.slow=tuple(dict.fromkeys(c for c in device.SLOW if c in needed and c not in self.fast))
        self.failed.update(self.fast+self.slow)

    def _record(self,report):
        self.failed.difference_update(report.updated)
        self.failed.update(report.failed)
        if "control" in report.updated:self.control_updated_at=time.monotonic()
        if "battery" in report.updated:self.battery_updated_at=time.monotonic()
        if report.updated:self.last_update_success=True

    def async_update_listeners(self):
        pass

    async def poll(self):
        now=time.monotonic()
        groups=[(key,names) for key,names,period in (
            ("fast",self.fast,self.row["poll_snel_s"]),("slow",self.slow,self.row["poll_langzaam_s"]))
            if names and now-self.last_poll.get(key,-1e9)>=period]
        if not groups:return
        names=tuple(dict.fromkeys(c for _,ns in groups for c in ns))
        for key,_ in groups:self.last_poll[key]=now
        try:
            report=await asyncio.wait_for(self.device.async_poll(names),timeout=45)
            self._record(report)
            if not report.updated:self.last_update_success=False
        except Exception as exc:
            self.failed.update(names);self.last_update_success=False
            LOG.warning("Accu-uitlezing mislukt (%s)",type(exc).__name__)

    async def async_write(self,component,field,value,*,schedule_refresh=False):
        if not self.owner.writes_allowed():
            raise HomeAssistantError("Regeling niet vrijgegeven of oude integratie nog actief")
        # The supplied device model validates encoding and register addresses.
        await getattr(self.device,component).write(field,value)


def ha_state(eid,value,attrs=None):
    if value is None or (isinstance(value,float) and not math.isfinite(value)):value="unavailable"
    elif isinstance(value,bool):value="on" if value else "off"
    return {"entity_id":eid,"state":str(value),"attributes":attrs or {}}


def field_value(c,domain,d):
    if not c.last_update_success or any(comp in c.failed for comp,_ in required_fields(d)):
        return None
    try:
        v=d.device_value_fn(c.device) if d.device_value_fn else getattr(getattr(c.device,d.component),d.field or d.key)
        if v is None:return None
        if d.value_fn:v=d.value_fn(v)
        if domain=="binary_sensor":return bool(v)
        if domain=="switch":return v==d.command_on
        if domain=="select":return next((opt for opt,val in d.options_map.items() if val==v),None)
        return v
    except (ValueError,TypeError,AttributeError,ArithmeticError):
        return None


class Controller:
    def __init__(self,ha):
        self.ha=ha;self.hass=HassStates()
        self.data,self.imported=load_data(ha)
        self.lock=threading.RLock();self.snap={};self.daily_snap={};self.daily_bridge=None
        self.daily=DailyMeters(self.data.get("dagtellers",daily_defaults()),ha)
        self.running=False;self.pending_restart=False;self.message="Regeling uitgeschakeld"
        self.phases=[];self.connections=[];self.last_tick=0;self.plan={};self.plan_at=0
        self.loop=None;self.bridge=None;self.closing=False;self.jobs={};self.paused=False;self.config_lock=threading.Lock()
        self.thread=threading.Thread(target=self._worker,name="accuregeling",daemon=True)
        self.thread.start()

    def status(self):
        with self.lock:
            return dict(data=deepcopy(self.data),imported=self.imported,running=self.running,
                        pending_restart=self.pending_restart,legacy_off=legacy_off(),message=self.message,
                        setting_specs={k:dict(label=s.label,minimum=s.minimum,maximum=s.maximum,step=s.step,unit=s.unit) for k,s in SETTINGS.items()},
                        phases=[{"slot":p.n,"physical":configured_phase(p.config),"status":p.status} for p in self.phases])

    def snapshot(self):
        with self.lock:
            return {**(self.snap if self.running else {}),**self.daily_snap}

    def writes_allowed(self):
        return self.running and not self.closing and legacy_off()

    def _worker(self):
        self.loop=asyncio.new_event_loop()
        asyncio.set_event_loop(self.loop)
        try:self.loop.run_until_complete(self.run())
        except Exception as exc:
            self.running=False;self.message="Regeling gestopt: "+type(exc).__name__
            LOG.exception("Regelaar gestopt")
        finally:self.loop.close()

    async def refresh_ha(self):
        while not self.closing:
            try:
                rows=await asyncio.to_thread(self.ha,"/states")
                self.hass.update(rows)
            except Exception:
                self.hass.online=False
                self.hass.states={}
            await asyncio.sleep(1)

    async def refresh_daily(self):
        while not self.closing:
            if self.hass.online:
                try:
                    dashboard,mqtt=await asyncio.to_thread(self.daily.update,self.hass.states.copy())
                    with self.lock:self.daily_snap=dashboard
                    if self.daily_bridge:self.daily_bridge.publish(mqtt)
                except Exception as exc:
                    LOG.warning("Dagtellers niet bijgewerkt (%s)",type(exc).__name__)
            elif self.daily_bridge:self.daily_bridge.publish({})
            await asyncio.sleep(2)

    async def init_devices(self):
        cfg=validated(self.data)
        if not cfg["koppelingen_bevestigd"] or not legacy_off():
            raise ValueError("Oude regeling uitzetten en fasekoppelingen bevestigen")
        for i,row in enumerate(cfg["fasen"],1):
            conn=ModbusConnection(ModbusTcpParams(host=row["host"],port=row["port"]))
            self.connections.append(conn)
            unit=conn.for_unit(row["unit_id"])
            unit.set_message_spacing(row["message_wait_milliseconds"]/1000)
            device=MODELS[row["device_version"]](unit)
            unit.set_message_spacing(row["message_wait_milliseconds"]/1000)
            c=Coordinator(self,device,row,self.data["extra_diagnostics"])
            row["settings"]=self.data["settings"];row["coordinator"]=c
            phase=Phase(self.hass,i,row)
            phase.manual_power.update(self.data["manual"][i-1])
            self.phases.append(phase)
        for p in self.phases:p.peers=self.phases
        self.running=True
        self.message="Opstartvertraging"
        self.ready_at=time.monotonic()+self.data["settings"]["opstartvertraging"]
        if self.data["mqtt_discovery"]:
            from .mqtt_bridge import MQTTBridge
            self.bridge=MQTTBridge(self)

    async def run(self):
        ha_task=asyncio.create_task(self.refresh_ha())
        if self.data["mqtt_discovery"] and self.daily.config["publiceer_mqtt"]:
            from .mqtt_bridge import MQTTBridge
            self.daily_bridge=MQTTBridge(self,root="energiecentrale/dagtellers",client_id="energiecentrale-dagtellers")
        daily_task=asyncio.create_task(self.refresh_daily())
        try:
            if self.data["active"]:
                try:await self.init_devices()
                except Exception as exc:
                    self.running=False
                    self.message="Regeling niet gestart: "+str(exc)
                    LOG.warning("Regeling niet gestart (%s)",type(exc).__name__)
            while not self.closing:
                if self.running:
                    if not legacy_off():
                        # Do not compete for control with another integration.
                        self.running=False;self.message="Geblokkeerd: oude integratie actief"
                    else:
                        if not self.paused:await self.schedule()
                self.make_snapshot()
                await asyncio.sleep(1)
        finally:
            ha_task.cancel();daily_task.cancel()
            await asyncio.gather(ha_task,daily_task,return_exceptions=True)
            if self.daily_bridge:self.daily_bridge.close()
            await asyncio.gather(*self.jobs.values(),return_exceptions=True)
            if self.bridge:self.bridge.close()
            await asyncio.gather(*(p.coordinator.device.modbus_unit.disconnect() for p in self.phases),return_exceptions=True)

    async def phase_job(self,p,due,planned):
        if p.lock.locked() or p.pending_request is not None:return
        async with p.lock:
            await p.coordinator.poll()
        if not self.paused and self.writes_allowed() and time.monotonic()>=self.ready_at and p.pending_request is None:
            if due or p.urgent_net_violation(planned) or planned is not None:
                await p.cycle(planned=planned)

    async def schedule(self):
        clock=time.monotonic();settings=self.data["settings"]
        due=clock-self.last_tick>=settings["regelinterval"]
        if due:self.last_tick=clock
        for n,job in list(self.jobs.items()):
            if job.done():
                try:job.result()
                except Exception as exc:LOG.warning("Regelcyclus afgebroken (%s)",type(exc).__name__)
                self.jobs.pop(n,None)
        plan={}
        all_auto=all(p.mode=="auto" and p.pending_request is None and p.state(p.link)=="on" and p.state(p.rs)=="on" for p in self.phases)
        recent=clock-self.plan_at<=min(30,max(10,2*settings["regelinterval"]))
        if all_auto and recent:plan={n:max(0,t) for n,t in self.plan.items()}
        elif not all_auto:self.plan={}
        if all_auto and all(not p.lock.locked() and p.n not in self.jobs for p in self.phases):
            try:
                rows=[]
                for p in self.phases:
                    net,c,ta,tb,tc,a,b=p.measurements()
                    if not p.measurements_ready(ta,tb,tc,a,b) or not p.control_sample_fresh(ta,tb,tc,a,b):
                        raise ValueError("Wacht op meting")
                    rows.append((net-c,*p.caps()))
                margin=min(settings["doel_netvermogen"],settings["hysterese_ontladen"])
                targets=allocate(rows,margin,extra_load=sum(p.last_ev_w or 0 for p in self.phases))
                local=[local_target(base,ch,dis,margin) for base,ch,dis in rows]
                plan={p.n:t for p,t,base in zip(self.phases,targets,local) if t!=base}
                self.plan=plan;self.plan_at=clock
            except (ValueError,TypeError,AttributeError):pass
        for p in self.phases:
            if p.n not in self.jobs:
                self.jobs[p.n]=asyncio.create_task(self.phase_job(p,due,plan.get(p.n)))
        self.message="Regeling actief" if clock>=self.ready_at else "Opstartvertraging"

    def make_snapshot(self):
        snapshot={}
        def add(eid,value,attrs=None):
            snapshot[eid]=ha_state(eid,value,attrs)
        for p in self.phases:
            prefix=f"energie_balans_fase_{p.n}_";c=p.coordinator;physical=configured_phase(p.config)
            add("sensor."+prefix+"accunaam",f"{p.config.get('accu_naam') or 'Accu '+str(p.n)} · {physical}",
                {"p1_fase":physical,"p1_afname":p.pin,"p1_teruglevering":p.pout,"accu_nummer":p.n})
            add("sensor."+prefix+"status",p.status[:255],{"modus":p.mode,"p1_fase":physical,
                "p1_afname":p.pin,"p1_teruglevering":p.pout,"accumeter":p.meter,"laadpaalmeter_fase":p.ev,
                "laadpaal_vermogen_w":p.last_ev_w,"p1_netvermogen_w":p.last_physical_net,
                "netvermogen_excl_laadpaal_w":p.last_physical_net-p.last_ev_w if p.last_physical_net is not None and p.last_ev_w is not None else None,
                "laatste_correctie":p.last,"opdracht_in_behandeling":p.pending_request})
            add("binary_sensor."+prefix+"auto",self.running and p.mode=="auto")
            add("binary_sensor."+prefix+"modbus_connection",c.last_update_success,{"device_class":"connectivity"})
            add("select."+prefix+"modus",p.mode,{"options":["auto","charge","standby","discharge"]})
            for mode in ("charge","discharge"):
                add("number."+prefix+"manual_"+mode+"_power",p.manual_power[mode],{"min":50,"max":2500,"step":50,"unit_of_measurement":"W"})
            for (domain,key),d in c.descriptions.items():
                attrs={}
                for target,source in (("unit_of_measurement","native_unit_of_measurement"),("device_class","device_class"),("state_class","state_class")):
                    if getattr(d,source):attrs[target]=getattr(d,source)
                if domain=="number":attrs.update(min=d.native_min_value,max=d.native_max_value,step=d.native_step)
                if domain=="select":attrs["options"]=list(d.options_map)
                add(domain+"."+prefix+key,field_value(c,domain,d),attrs)
            for key,source in {"actief_vermogen":p.meter,**p.config.get("meter_extra",{})}.items():
                s=self.hass.states.get(source)
                value=s.state if s else None
                if key=="actief_vermogen" and value is not None:
                    try:value=float(value)*p.sign
                    except ValueError:value=None
                add("sensor."+prefix+"meter_"+key,value,{"unit_of_measurement":s.attributes.get("unit_of_measurement")} if s else {})
        if self.phases:
            for i,key in enumerate(PV_KEYS,1):
                try:w,_=read_w(self.hass,self.data["config"][key])
                except Exception:w=None
                add(f"sensor.energie_balans_zonnepanelen_l{i}_vermogen",w,{"unit_of_measurement":"W","device_class":"power","state_class":"measurement"})
            add("sensor.energie_balans_softwareversie","2.0.4",{"laadpaalmeter":self.data["config"]["laadpaalmeter"]})
            add("button.energie_balans_regelaar_opnieuw_starten","unknown")
            for key,s in SETTINGS.items():
                add("number.energie_balans_instelling_"+key,self.data["settings"][key],
                    {"min":s.minimum,"max":s.maximum,"step":s.step,"unit_of_measurement":s.unit})
        with self.lock:self.snap=snapshot
        if self.bridge:self.bridge.publish(snapshot if self.running else {})

    def submit(self,coro,timeout=60):
        if self.loop is None or not self.loop.is_running():
            coro.close();raise ValueError("Regelaar nog niet beschikbaar")
        future=asyncio.run_coroutine_threadsafe(coro,self.loop)
        return future.result(timeout)

    async def standby_all(self):
        if not self.running:return
        # Wait for existing operations before verified standby.
        await asyncio.gather(*self.jobs.values(),return_exceptions=True)
        self.jobs={}
        result=await asyncio.gather(*(p.request("standby") for p in self.phases),return_exceptions=True)
        if any(isinstance(v,BaseException) or p.state(p.force)!="standby" for p,v in zip(self.phases,result)):
            raise ValueError("Stand-by niet bevestigd; configuratie niet gewijzigd")

    def save_config(self,data):
        with self.config_lock:
            clean=validate_input(data)
            clean["manual"]=deepcopy(self.data["manual"])
            if self.running:self.submit(self.stop_for_save())
            save_data(clean)
            with self.lock:
                self.data=clean;self.pending_restart=True;self.message="Configuratie opgeslagen; herstart add-on"
            return self.status()

    async def stop_for_save(self):
        # Prevent scheduler adding jobs during standby transition.
        previous=self.ready_at
        self.paused=True;self.ready_at=float("inf")
        try:
            await self.standby_all()
        except Exception:
            self.paused=False;self.ready_at=previous
            raise
        self.running=False

    async def action(self,domain,action,params):
        if self.paused or not self.writes_allowed() or time.monotonic()<self.ready_at:
            raise ValueError("Interne regeling niet vrijgegeven of nog bezig met opstarten")
        if domain=="energie_balans" and action=="accu_bedrijf":
            n=params.get("accu");mode=params.get("modus")
            if type(n) is not int or n not in (1,2,3) or mode not in ("auto","charge","standby","discharge"):
                raise ValueError("Ongeldige opdracht")
            await self.phases[n-1].request(mode)
            return
        eid=params.get("entity_id","")
        if domain=="button" and eid=="button.energie_balans_regelaar_opnieuw_starten" and action=="press":
            old=[p.mode for p in self.phases];previous=self.ready_at
            self.paused=True;self.ready_at=float("inf")
            try:
                await self.standby_all()
                for p,m in zip(self.phases,old):
                    if m=="auto":p.mode="auto"
                self.ready_at=time.monotonic()+self.data["settings"]["opstartvertraging"]
            except Exception:
                self.ready_at=previous
                raise
            finally:self.paused=False
            return
        if domain=="number" and action=="set_value" and eid.startswith("number.energie_balans_instelling_"):
            key=eid.rsplit("instelling_",1)[1]
            if key not in SETTINGS or (val:=valid_value(key,params.get("value"))) is None:raise ValueError("Ongeldige regelinstelling")
            raise ValueError("Wijzig regelinstellingen in het tabblad Configuratie van de add-on en herstart deze")
        for p in self.phases:
            prefix=f"{domain}.energie_balans_fase_{p.n}_"
            if not eid.startswith(prefix):continue
            key=eid[len(prefix):]
            if domain=="select" and key in ("modus","force_mode") and action=="select_option":
                mode=params.get("option")
                if mode not in ("auto","charge","standby","discharge"):raise ValueError("Ongeldige modus")
                await p.request(mode);return
            if domain=="number" and key in ("manual_charge_power","manual_discharge_power") and action=="set_value":
                mode=key.split("_")[1];v=params.get("value")
                if type(v) not in (int,float) or not math.isfinite(v) or not 50<=v<=2500 or v%50:
                    raise ValueError("Handmatig vermogen 50–2500 W in stappen van 50 W")
                p.manual_power[mode]=int(v);self.data["manual"][p.n-1][mode]=int(v);save_data(self.data)
                if p.mode==mode:await p.request(mode)
                return
            # Keep raw register writes constrained to explicit standby. The
            # automatic controller exclusively owns live force/power registers.
            d=p.coordinator.descriptions.get((domain,key))
            if not d or p.mode!="standby" or p.state(p.force)!="standby":
                raise ValueError("Registerbediening alleen in bevestigde stand-by")
            if key in ("set_charge_power","set_discharge_power"):
                raise ValueError("Gebruik handmatig vermogen en de accumodus")
            if domain=="number" and action=="set_value":
                v=params.get("value")
                if type(v) not in (int,float) or not math.isfinite(v) or not d.native_min_value<=v<=d.native_max_value or (v-d.native_min_value)%d.native_step:
                    raise ValueError("Ongeldige registerwaarde")
                raw=int(v)
            elif domain=="switch" and action in ("turn_on","turn_off"):
                raw=d.command_on if action=="turn_on" else d.command_off
            elif domain=="select" and action=="select_option" and params.get("option") in d.options_map:
                raw=d.options_map[params["option"]]
            else:raise ValueError("Bediening niet toegestaan")
            async with p.lock:
                await p.coordinator.async_write(d.component,d.field or d.key,raw)
                await asyncio.sleep(self.data["settings"]["readback_eerste_wachttijd"])
                report=await p.coordinator.device.async_poll((d.component,))
                p.coordinator._record(report)
                if d.component not in report.updated or getattr(getattr(p.coordinator.device,d.component),d.field or d.key)!=raw:
                    raise ValueError("Modbus-register niet bevestigd")
            return
        raise ValueError("Onbekende accu-entiteit")

    def command(self,domain,action,params):
        self.submit(self.action(domain,action,params))
        return {"ok":True}

    def stop(self):
        if self.running:
            try:self.submit(self.stop_for_save(),timeout=60)
            except Exception:LOG.warning("Afsluiten: stand-by niet bevestigd")
        self.closing=True
        self.thread.join(timeout=10)
