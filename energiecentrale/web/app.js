import * as draw from './drawing.js';
import {patchMarkup,suspendAnimations} from './patch.js';
const $=id=>document.getElementById(id);
const state={},views={},activePointers=new Set();
let page='energiecentrale',online=false,loaded=false,polling=false,config,initialized=false,resizeFrame=0,resumeAt=0,toastTimer,carNative=[],carFallback=null,carBuilding=false;
const safe=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const valid=e=>e&&e.state!==''&&!['unknown','unavailable'].includes(e.state);
function display(id){const e=state[id];return valid(e)?e.state+(e.attributes?.unit_of_measurement?' '+e.attributes.unit_of_measurement:''):'—'}
function human(id){return state[id]?.attributes?.friendly_name||id.split('.')[1].replace(/_/g,' ')}
function notice(s){const el=$('toast');el.textContent=s;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,4200)}
async function api(path,options={}){const r=await fetch('./api/'+path,{cache:'no-store',...options});const d=await r.json();if(!r.ok)throw Error(d.error||'HA niet bereikbaar');return d}
async function service(domain,action,data){
 if(!online)throw Error('Home Assistant niet bereikbaar');
 await api('service',{method:'POST',headers:{'Content-Type':'application/json','X-Energy-Request':'1'},body:JSON.stringify({domain,action,data})});notice('Opdracht verstuurd');await poll()
}
const hass={states:state,config:{time_zone:'Europe/Amsterdam'},callService:service,callApi:(method,path)=>{if(method==='GET'&&path.startsWith('history/period/'))return api('history?route='+encodeURIComponent(path));throw Error('Niet ondersteund')},callWS:async r=>{
 if(r.type==='call_service'&&r.domain==='weather'&&r.service==='get_forecasts')return {response:await api('forecast?entity='+encodeURIComponent(r.target.entity_id)+'&type='+encodeURIComponent(r.service_data.type))};
 throw Error('Niet ondersteund')
}};
function el(tag,cl=''){const e=document.createElement(tag);e.className=cl;return e}
function text(parent,tag,value,cl=''){const e=el(tag,cl);e.textContent=value;parent.append(e);return e}
function btn(parent,label,fn){const b=text(parent,'button',label);b.type='button';b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await fn()}catch(e){notice(e.message||'Bediening mislukt')}finally{b.disabled=false;refreshControls()}};return b}
function parentHA(){try{const root=parent!==window&&parent.document.querySelector('home-assistant');return root?.hass?{root,win:parent,doc:parent.document,hass:root.hass}:null}catch{return null}}
function info(id){
 const ha=parentHA();if(ha?.hass.states[id]){ha.root.dispatchEvent(new ha.win.CustomEvent('hass-more-info',{detail:{entityId:id},bubbles:true,composed:true}));return}
 $('dialog-title').textContent=human(id);const c=$('dialog-content');c.replaceChildren();text(c,'h2',display(id));const e=state[id];
 if(e){for(const [k,v] of Object.entries(e.attributes||{})){if(typeof v==='number'||typeof v==='string')text(c,'p',k.replace(/_/g,' ')+': '+v)}}
 $('dialog').showModal();
 if(valid(e)&&Number.isFinite(Number(e.state))){
   const graph=el('div');c.prepend(graph);
   const plot=async hours=>{
     graph.textContent='Geschiedenis laden…';
     try{
       const end=new Date(),start=new Date(end.getTime()-hours*3600000);
       const series=await api('history?route='+encodeURIComponent('history/period/'+encodeURIComponent(start.toISOString())+'?filter_entity_id='+encodeURIComponent(id)+'&end_time='+encodeURIComponent(end.toISOString())+'&minimal_response&no_attributes'));
       const pts=(series[0]||[]).map(r=>[Date.parse(r.last_updated||r.last_changed),Number(r.state)]).filter(r=>r.every(Number.isFinite));
       if(!pts.length){graph.textContent='Geen geschiedenis beschikbaar';return}
       const low=Math.min(...pts.map(r=>r[1])),high=Math.max(...pts.map(r=>r[1])),span=high-low||1;
       const path=pts.map((r,i)=>(i?'L':'M')+(15+570*(r[0]-start.getTime())/(end-start)).toFixed(2)+' '+(165-145*(r[1]-low)/span).toFixed(2)).join(' ');
       graph.innerHTML='<svg viewBox="0 0 600 185" width="100%" role="img" aria-label="Meetwaarde geschiedenis"><path d="'+path+'" stroke="#63d2ef" stroke-width="2" fill="none"/><text x="15" y="12" fill="#cae7f2" font-size="12">'+safe(high.toLocaleString('nl-NL'))+'</text><text x="15" y="180" fill="#cae7f2" font-size="12">'+safe(low.toLocaleString('nl-NL'))+'</text></svg>';
     }catch(err){graph.textContent=err.message}
   };
   const filters=el('div','car-buttons');c.prepend(filters);for(const h of [6,24,72,168])btn(filters,h<24?h+' uur':h/24+' dag(en)',()=>plot(h));plot(24);
 }
}
$('dialog-close').onclick=()=>$('dialog').close();
function surface(parent,name,scroll=false){
 const host=el('div','surface'+(scroll?' scroll':''));parent.append(host);const shadow=host.attachShadow({mode:'open'});
 const css=el('link');css.rel='stylesheet';css.href='./'+name+'.css';shadow.append(css);
 const styles=el('style');styles.textContent=':host{display:block;width:100%;min-width:0;color:inherit}*,*::before,*::after{box-sizing:border-box}.canvas{width:100%;min-width:0}.canvas svg{display:block}.animations-suspended,.animations-suspended *{animation-play-state:paused!important}.mode-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.mode-grid button{height:34px;border:1px solid #385266;border-radius:9px;font:600 10px Arial;background:#1c1c1c;color:#e0eaf4;cursor:pointer;padding:3px}.mode-grid button.on{background:#19766a}.mode-grid button:disabled{opacity:.5}.battery-wrap{min-width:1272px;width:100%;position:relative;}button,input{color:inherit}';shadow.append(styles);
 const wrap=el('div',name==='battery'?'battery-wrap':'');shadow.append(wrap);
 const root=el('div','canvas');root.id='dashboard';wrap.append(root);root.hass=hass;
 root.addEventListener('hass-more-info',e=>info(e.detail.entityId));views[name]={host,root,wrap};return views[name]
}
const controls=[];
function numberControl(parent,id,label,range=true,manual=false){
 const input=el('input');input.type=range?'range':'number';input.dataset.entity=id;input.setAttribute('aria-label',label);
 const out=el('output');const box=el('label',manual?'eb-manual-row':'');
 if(manual){text(box,'span',label);box.append(input,out)}
 else if(range){const title=el('span','eb-ev-label');text(title,'span',label);title.append(out);box.append(title,input)}
 else{box.className='entity-row';text(box,'span',label);const right=el('div');right.append(input,out);box.append(right)}
 parent.append(box);
 let editing=false,until=0,pending=false;
 const update=()=>{const s=state[id],a=s?.attributes||{},v=Number(s?.state),lo=manual?50:Number(a.min),hi=manual?2500:Number(a.max),step=manual?50:Number(a.step);const ok=online&&valid(s)&&[v,lo,hi,step].every(Number.isFinite)&&v>=lo&&v<=hi&&step>0;
  input.disabled=!ok||pending;
  if(!editing&&Date.now()>until){input.min=String(ok?lo:0);input.max=String(ok?hi:1);input.step=String(ok?step:1);input.value=String(ok?v:0);out.textContent=ok?Math.round(v*100)/100+' '+(manual?'W':a.unit_of_measurement||''):'—'}
 };
 input.addEventListener('pointerdown',()=>editing=true);input.addEventListener('focus',()=>editing=true);
 input.addEventListener('input',()=>{editing=true;out.textContent=input.value+' '+(manual?'W':state[id]?.attributes?.unit_of_measurement||'')});
 input.addEventListener('pointercancel',()=>{editing=false;update()});
 input.addEventListener('blur',()=>{editing=false;update()});
 input.addEventListener('change',async()=>{const value=Number(input.value);editing=false;pending=true;until=Date.now()+1500;try{await service('number','set_value',{entity_id:id,value})}catch(e){until=0;notice(e.message)}finally{pending=false;update()}});
 controls.push(update);update();return box
}
function switchControl(parent,id){
 const b=btn(parent,'Laadpaal',async()=>{const s=state[id]?.state;if(!['on','off'].includes(s))throw Error('Laadpaal onbekend');await service('switch',s==='on'?'turn_off':'turn_on',{entity_id:id})});
 controls.push(()=>{const s=state[id]?.state;b.disabled=!online||!['on','off'].includes(s);b.classList.toggle('on',s==='on');b.textContent=s==='on'?'⏻ Laadpaal aan':s==='off'?'⏻ Laadpaal uit':'Laadpaal onbekend'});return b
}
function batteryControls(v){
 const wrap=v.wrap,ev=el('div','eb-ev');ev.id='ev_controls';ev.style.cssText='position:absolute;left:calc(100% / 3 + 18.67px);width:calc(100% / 6 - 31.67px);bottom:40px';wrap.append(ev);
 numberControl(ev,'number.abl_emh1_abl_maximale_laadstroom','Max. laadstroom');switchControl(ev,'switch.abl_emh1_abl_laadpaal_ingeschakeld');
 const last=text(ev,'div','','eb-ev-last');controls.push(()=>last.textContent=display('sensor.abl_emh1_abl_emh1_laatste_schakelopdracht'));
 const slots=[];
 for(let i=1;i<=3;i++){
  const sliders=el('div','eb-manual');sliders.id='accu_slider_'+i;sliders.style.width='calc(100% / 6 - 31.67px)';
  numberControl(sliders,'number.energie_balans_fase_'+i+'_manual_charge_power','Laden',true,true);
  numberControl(sliders,'number.energie_balans_fase_'+i+'_manual_discharge_power','Ontladen',true,true);
  const modes=el('div','mode-grid');modes.id='accu_control_'+i;modes.style.width=sliders.style.width;
  for(const [mode,label] of [['auto','⟳ Auto'],['charge','▣ Laden'],['standby','Ⅱ Stand-by'],['discharge','▣ Ontladen']]){
   const b=btn(modes,label,()=>service('energie_balans','accu_bedrijf',{accu:i,modus:mode}));
   controls.push(()=>{const prefix='energie_balans_fase_'+i;const a=state['binary_sensor.'+prefix+'_auto'],rs=state['switch.'+prefix+'_rs485_control_mode'],f=state['select.'+prefix+'_force_mode'];b.disabled=!online||!valid(a)||!valid(rs)||!valid(f);b.classList.toggle('on',mode==='auto'?a?.state==='on':a?.state!=='on'&&rs?.state==='on'&&f?.state===mode)})
  }
  wrap.append(sliders,modes);slots.push({sliders,modes,i})
 }
 controls.push(()=>{
  const order=config.batteryVariables.accus.map((b,i)=>({i,naam:valid(state[b.naam_sensor])?state[b.naam_sensor].state:b.naam})).sort((a,b)=>a.naam.replace(/ · (?:L[123]|Fase onbekend)$/,'').localeCompare(b.naam.replace(/ · (?:L[123]|Fase onbekend)$/,''),'nl',{numeric:true,sensitivity:'base'})||a.i-b.i);
  for(const item of slots){const rank=order.findIndex(b=>b.i===item.i-1);const left='calc('+((rank+3)*100/6)+'% + '+(30-(rank+3)*34/6)+'px)';if(item.sliders.style.left!==left){item.sliders.style.left=left;item.modes.style.left=left}}
 });
}
function entityCard(parent,cfg){
 const box=el('div','panel');parent.append(box);if(cfg.title)text(box,'h2',cfg.title);
 for(const item of cfg.entities||[]){const id=typeof item==='string'?item:item.entity,label=(typeof item==='object'&&item.name)||human(id);
  if(id.startsWith('number.'))numberControl(box,id,label,false);
  else if(id.startsWith('button.')){const r=el('div','entity-row');text(r,'span',label);const b=btn(r,'Indrukken',()=>{if(id.endsWith('opnieuw_starten')&&!confirm('Regelaar opnieuw starten?'))return;return service('button','press',{entity_id:id})});controls.push(()=>b.disabled=!online||!valid(state[id]));box.append(r)}
  else{const r=el('div','entity-row');const name=text(r,'span',label),v=text(r,'b','—');name.onclick=()=>info(id);name.style.cursor='pointer';controls.push(()=>v.textContent=display(id));box.append(r)}
 }
 return box
}
function buildBattery(){
 const p=$('accubediening');batteryControls(surface(p,'battery',true));const status=el('div','panel');p.append(status);text(status,'h2','Automatische faseregeling – laatste opdracht/status');
 const rows=el('div');status.append(rows);controls.push(()=>{const arr=[1,2,3].map(i=>({i,name:valid(state['sensor.energie_balans_fase_'+i+'_accunaam'])?state['sensor.energie_balans_fase_'+i+'_accunaam'].state:'Accu '+i})).sort((a,b)=>a.name.localeCompare(b.name,'nl',{numeric:true}));patchMarkup(rows,arr.map(({i,name})=>'<p><b>'+safe(name)+'</b> · '+(state['binary_sensor.energie_balans_fase_'+i+'_auto']?.state==='on'?'Auto aan':'Auto uit')+' — '+safe(display('sensor.energie_balans_fase_'+i+'_status'))+'</p>').join(''))});
 surface(p,'batteryDetails');entityCard(p,config.settings);const expl=el('div','panel');p.append(expl);text(expl,'p',config.settingNote);text(expl,'p',config.powerNote.replace(/[#*]/g,''));
 const grid=el('div','three');p.append(grid);for(const col of config.powerCards)for(const card of col.cards)entityCard(grid,card)
}
async function nativeCard(cfg,ha){
 const helpers=typeof ha.win.loadCardHelpers==='function'?await ha.win.loadCardHelpers():null;
 if(!helpers)throw Error('HA-kaarthelper ontbreekt');
 const c=helpers.createCardElement(cfg);if(!c||c.tagName?.toLowerCase()==='hui-error-card')throw Error('Kaart niet beschikbaar');c.hass=ha.hass;return c
}
function carFallbackBuild(grid){
 const columns=[0,1,2,3].map(()=>{const c=el('div','car-col');grid.append(c);return c});
 const carPrefix='vxkf3dgxtp1078989_';
 const s=id=>'sensor.'+carPrefix+id, b=id=>'button.'+carPrefix+id;
 const cabin=el('div','panel car-fallback');columns[0].append(cabin);text(cabin,'h2','BINNENTEMPERATUUR');const temp=text(cabin,'h2','—');const img=el('img');img.src='/local/Astra/dash_uit.png';cabin.append(img);controls.push(()=>{temp.textContent=display(s('luchttemperatuur'));const src='/local/Astra/dash_'+(state['binary_sensor.'+carPrefix+'voorconditioneren']?.state==='on'?'aan':'uit')+'.png';if(img.getAttribute('src')!==src)img.src=src});
 const cb=el('div','car-buttons');cabin.append(cb);btn(cb,'🔥 ❄ Start',()=>service('button','press',{entity_id:b('start_voorconditioneren')}));btn(cb,'Stop',()=>service('button','press',{entity_id:b('stop_voorconditioneren')}));
 const charge=el('div','panel car-fallback');columns[0].append(charge);switchControl(charge,'switch.abl_emh1_abl_laadpaal_ingeschakeld');numberControl(charge,'number.abl_emh1_abl_maximale_laadstroom','Max. laadstroom');entityCard(columns[0],{entities:['sensor.abl_emh1_1w1108_laadstatus','sensor.abl_emh1_abl_schakelstatus','sensor.abl_emh1_abl_ingestelde_stroomlimiet']});
 entityCard(columns[1],{title:'🚗 Opel Astra Hybrid',entities:[{entity:s('kilometerstand'),name:'Kilometerstand'},{entity:s('batterij'),name:'Batterij'},{entity:s('brandstof'),name:'Brandstof'},{entity:s('bereik'),name:'Elektrisch bereik'},{entity:s('brandstof_bereik'),name:'Brandstof bereik'},{entity:'binary_sensor.'+carPrefix+'batterij_aan_het_laden',name:'Aan het laden'},{entity:'binary_sensor.'+carPrefix+'deuren',name:'Deuren'},{entity:'binary_sensor.'+carPrefix+'motor',name:'Motor actief'},{entity:s('temperatuur'),name:'Buitentemperatuur'},b('wakker_worden')]});
 const location=el('div','panel car-fallback');columns[1].append(location);btn(location,'Voertuiglocatie openen',()=>info('device_tracker.'+carPrefix+'voertuig'));const mapLink=text(location,'a','Open Home Assistant-kaart');mapLink.href='/map';mapLink.target='_blank';mapLink.rel='noopener';mapLink.style.cssText='display:block;color:#9ae6ff;margin-top:8px';
 const car=el('div','panel car-fallback');columns[2].append(car);text(car,'h2','KILOMETERSTAND');const km=text(car,'h2','—');controls.push(()=>km.textContent=display(s('kilometerstand')));const pic=el('img');pic.src='/local/stellantis_vehicles/OV-ACNT200008774884/VXKF3DGXTP1078989.png';car.append(pic);const vals=text(car,'h2','—');controls.push(()=>vals.textContent='🔋 '+display(s('batterij'))+'　⛽ '+display(s('brandstof')));const locks=el('div','car-buttons');car.append(locks);btn(locks,'🔒 Vergrendel',()=>service('button','press',{entity_id:b('deuren_vergrendelen')}));btn(locks,'🔓 Ontgrendel',()=>service('button','press',{entity_id:b('deuren_ontgrendelen')}));
 text(columns[3],'h2','ABL eMH1')
}
async function buildCar(){
 if(carBuilding||$('laadpaal').children.length)return;
 carBuilding=true;const grid=el('div','car-grid');const bg=config.car.background?.image?.metadata?.thumbnail;
 if(bg)grid.style.backgroundImage='url("'+bg.replace(/256x256$/,'original')+'")';$('laadpaal').append(grid);
 const ha=parentHA();
 try{
  if(!ha)throw Error('Native HA-kaarten niet beschikbaar');
  // Use the original HA cards, including original Astra picture-elements and map.
  const media=config.car.background?.image?.media_content_id;if(media){try{const r=await ha.hass.callWS({type:'media_source/resolve_media',media_content_id:media});if(r?.url&&r.url.startsWith('/'))grid.style.backgroundImage='url("'+r.url+'")'}catch{}}
  // The original Astra page uses button-card. Load the installed HA resource
  // if the current HA frontend has not yet visited a Lovelace dashboard.
  if(!ha.win.customElements.get('button-card')){
    try{
      const resources=await ha.hass.callWS({type:'lovelace/resources'});
      const r=resources.find(x=>x.type==='module'&&/button-card(?:\.js|\/)/i.test(x.url||''));
      if(r){const u=new URL(r.url,ha.win.location.origin);if(u.origin===ha.win.location.origin){
        await new Promise((resolve,reject)=>{const script=ha.doc.createElement('script');script.type='module';script.src=u.href;const timer=setTimeout(()=>reject(Error('button-card niet geladen')),6000);script.onload=()=>{clearTimeout(timer);resolve()};script.onerror=()=>{clearTimeout(timer);reject(Error('button-card niet beschikbaar'))};ha.doc.head.append(script)});
      }}
    }catch{}
  }
  const cards=[];
  for(const sec of config.car.sections){const col=el('div','car-col');grid.append(col);for(const cfg of sec.cards){if(cfg.type==='heading'){if(cfg.heading)text(col,'h3',cfg.heading);continue}const c=await nativeCard(cfg,ha);col.append(c);cards.push(c)}}
  carNative=cards;
 }catch(e){grid.replaceChildren();carNative=[];carFallbackBuild(grid);carFallback=grid}
 finally{carBuilding=false;refreshControls()}
}
function refreshControls(){if(page==='accubediening'||page==='laadpaal')for(const update of controls){try{update()}catch(e){console.warn(e)}}}
function render(){
 if(!initialized||!loaded||document.hidden||activePointers.size||Date.now()<resumeAt)return;
 const names=page==='energiecentrale'?['overview']:page==='accubediening'?['battery','batteryDetails']:page==='technische-details'?['technicalHeader','technical']:[];
 for(const name of names){const root=views[name].root;try{patchMarkup(root,draw[name].call(root,state,hass))}catch(e){console.error(name,e);notice('Weergave niet bijgewerkt')}}
 if(page==='laadpaal'&&carNative.length){const ha=parentHA();if(ha)for(const c of carNative)c.hass=ha.hass}
 refreshControls()
}
function switchPage(value){
 if(!['energiecentrale','accubediening','laadpaal','technische-details'].includes(value))return;page=value;
 for(const id of ['energiecentrale','accubediening','laadpaal','technische-details'])$(id).hidden=id!==page;
 for(const b of document.querySelectorAll('nav button')){if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
 for(const v of Object.values(views))suspendAnimations(v.root,v.host.closest('section')?.hidden===true);
 if(value==='laadpaal')buildCar();
 render()
}
window.addEventListener('energy-nav',e=>switchPage(e.detail));for(const b of document.querySelectorAll('nav button'))b.onclick=()=>switchPage(b.dataset.page);
document.addEventListener('pointerdown',e=>{if(e.composedPath().some(x=>x?.classList?.contains('scroll')))activePointers.add(e.pointerId)},{capture:true,passive:true});
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,e=>{if(activePointers.delete(e.pointerId))resumeAt=Date.now()+180},{capture:true,passive:true});
window.addEventListener('blur',()=>activePointers.clear());
async function poll(){if(polling||document.hidden)return;polling=true;try{const d=await api('states');for(const id of Object.keys(state))if(!(id in d.states))delete state[id];Object.assign(state,d.states);online=d.online;loaded=true;$('connection').textContent=online?'● Live':'● HA niet bereikbaar';$('connection').classList.toggle('off',!online);render()}catch(e){online=false;$('connection').textContent='● Verbinding verbroken';$('connection').classList.add('off');refreshControls()}finally{polling=false}}
document.addEventListener('visibilitychange',()=>{for(const v of Object.values(views))suspendAnimations(v.root,document.hidden||v.host.closest('section')?.hidden===true);if(!document.hidden)poll()});
window.addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(render)});
config=await fetch('./config.json').then(r=>r.json());
surface($('energiecentrale'),'overview');buildBattery();surface($('technische-details'),'technicalHeader');surface($('technische-details'),'technical');initialized=true;switchPage(page);poll();setInterval(poll,1000);
