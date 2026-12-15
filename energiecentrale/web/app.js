import * as draw from './drawing.js';
import {patchMarkup,suspendAnimations} from './patch.js';
const $=id=>document.getElementById(id);
const state={},views={},activePointers=new Set();
let page='energiecentrale',online=false,loaded=false,polling=false,config,initialized=false,resizeFrame=0,resumeAt=0,toastTimer,carNative=[],carControlStart=Infinity;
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
function setText(node,value){const next=String(value);if(node.textContent!==next)node.textContent=next}
function carValue(parent,id,tag='strong',className='',format=display){
 const node=text(parent,tag,'—',className);controls.push(()=>setText(node,format(id)));return node
}
function carAction(parent,label,id,className='',accessible=label){
 const node=btn(parent,label,()=>service('button','press',{entity_id:id}));
 node.classList.add('astra-action');if(className)node.classList.add(className);
 node.setAttribute('aria-label',accessible);node.title=accessible;
 controls.push(()=>{node.disabled=!online||!valid(state[id])});return node
}
function percent(id){const e=state[id],v=Number(e?.state);return valid(e)&&Number.isFinite(v)&&v>=0&&v<=100?v:null}
function pctText(id){const v=percent(id);return v===null?'— %':v.toLocaleString('nl-NL',{maximumFractionDigits:1})+'%'}
function kmText(id){const e=state[id],v=Number(e?.state);return valid(e)&&Number.isFinite(v)?v.toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2})+' km':'— km'}
function pctColor(v){return v===null?'#9ca8af':v<20?'#ff3b3b':v<50?'#ffa52d':v<75?'#ffd35b':'#32dc79'}
function carCard(parent,cls=''){const c=el('div','astra-card'+(cls?' '+cls:''));parent.append(c);return c}
function carGauge(parent,id,label){
 const c=carCard(parent,'astra-gauge'),arc=el('div','astra-arc');c.append(arc);
 const val=carValue(arc,id,'strong','astra-gauge-value',pctText);
 text(c,'div',label,'astra-gauge-label');
 controls.push(()=>{const v=percent(id),angle=(v??0)*1.8,color=pctColor(v);
   const p=angle+'deg';if(arc.style.getPropertyValue('--gauge-angle')!==p)arc.style.setProperty('--gauge-angle',p);
   if(arc.style.getPropertyValue('--gauge-color')!==color)arc.style.setProperty('--gauge-color',color);
 });
 c.onclick=()=>info(id);c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label',label);
 c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();info(id)}};
 return val
}
function carStatus(id){
 const e=state[id];if(!valid(e))return '—';
 if(id.endsWith('_batterij_aan_het_laden'))return e.state==='on'?'Aan het opladen':e.state==='off'?'Niet aan het opladen':display(id);
 if(id.endsWith('_deuren'))return e.state==='off'?'Vergrendeld':e.state==='on'?'Ontgrendeld':display(id);
 if(id.endsWith('_motor'))return e.state==='on'?'Aan':e.state==='off'?'Uit':display(id);
 return display(id)
}
function withDeadline(work,ms,label){
 let timer;
 return Promise.race([Promise.resolve().then(work),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label)),ms)})]).finally(()=>clearTimeout(timer))
}
async function resolveCarBackground(grid,ha){
 const media=config.car.background?.image?.media_content_id;if(!ha||!media)return;
 try{
  const result=await withDeadline(()=>ha.hass.callWS({type:'media_source/resolve_media',media_content_id:media}),4000,'Achtergrond niet opgelost');
  if(typeof result?.url==='string'&&result.url.startsWith('/')&&!result.url.startsWith('//'))grid.style.backgroundImage='url('+JSON.stringify(result.url)+')';
 }catch(e){console.debug('Astra: bestaande achtergrond behouden',e.message)}
}
async function tryNativeCarMap(slot,ha,mapCfg){
 // Maps are optional native enhancements. Their asynchronous loading never
 // blocks the car display or removes the working HA map link.
 if(!ha||!mapCfg||typeof ha.win.loadCardHelpers!=='function')return;
 let card=null;
 try{
  const helpers=await withDeadline(()=>ha.win.loadCardHelpers(),4000,'HA-kaarthelper reageert niet');
  if(typeof helpers?.createCardElement!=='function')throw Error('HA-kaarthelper ontbreekt');
  card=helpers.createCardElement(mapCfg);
  if(!card||card.tagName?.toLowerCase()!=='hui-map-card')throw Error('HA-kaart niet beschikbaar');
  card.hass=ha.root.hass;slot.append(card);
  if(card.updateComplete)await withDeadline(()=>card.updateComplete,4000,'Kaart is nog niet geladen');
  // Do not register an error or never-upgraded card as a live map.
  if(!card.shadowRoot&&!card.querySelector('ha-card'))throw Error('Kaart niet gerenderd');
  carNative.push(card);
 }catch(e){
  card?.remove();console.debug('Astra: kaartlink behouden',e.message)
 }
}
function buildCar(){
 // Construct our own controls immediately. HA custom-card promises can hang,
 // particularly in Ingress when their parent frontend has not loaded Lovelace.
 if($('laadpaal').children.length)return;
 const grid=el('div','car-grid astra-grid');const bg=config.car.background?.image?.metadata?.thumbnail;
 if(bg)grid.style.backgroundImage='url('+JSON.stringify(bg.replace(/256x256$/,'original'))+')';
 $('laadpaal').append(grid);
 carControlStart=controls.length;
 const columns=[0,1,2,3].map(()=>{const c=el('div','car-col');grid.append(c);return c});
 const prefix='vxkf3dgxtp1078989_';
 const s=id=>'sensor.'+prefix+id,b=id=>'button.'+prefix+id,bin=id=>'binary_sensor.'+prefix+id;
 const cabin=carCard(columns[0],'astra-cabin');
 text(cabin,'div','BINNENTEMPERATUUR','astra-kicker');carValue(cabin,s('luchttemperatuur'),'strong','astra-temperature');
 const dash=el('img','astra-dash');dash.alt='Astra dashboard';dash.src='/local/Astra/dash_uit.png';cabin.append(dash);
 const climate=el('div','astra-climate');cabin.append(climate);
 carAction(climate,'♨ ❄',b('start_voorconditioneren'),'astra-climate-start','Voorconditioneren starten');
 const fan=text(climate,'span','✣','astra-fan');fan.setAttribute('aria-label','Ventilator');
 carAction(climate,'⊘',b('stop_voorconditioneren'),'astra-climate-stop','Voorconditioneren stoppen');
 controls.push(()=>{const running=state[bin('voorconditioneren')]?.state==='on';
  const src='/local/Astra/dash_'+(running?'aan':'uit')+'.png';if(dash.getAttribute('src')!==src)dash.src=src;
  fan.classList.toggle('running',running)
 });
 const charge=carCard(columns[0],'astra-charge');
 text(charge,'h2','Laadpaal ABL eMH1');
 const power=switchControl(charge,'switch.abl_emh1_abl_laadpaal_ingeschakeld');power.classList.add('astra-charge-switch');
 const max=numberControl(charge,'number.abl_emh1_abl_maximale_laadstroom','Max. laadstroom');max.classList.add('astra-range');
 for(const [id,label] of [['sensor.abl_emh1_1w1108_laadstatus','Laadstatus'],['sensor.abl_emh1_abl_schakelstatus','Schakelstatus'],['sensor.abl_emh1_abl_ingestelde_stroomlimiet','Ingestelde stroomlimiet']]){
  const row=el('div','astra-row');charge.append(row);text(row,'span',label);carValue(row,id,'b')
 }
 const summary=carCard(columns[1],'astra-summary');text(summary,'h2','🚗 Opel Astra Hybrid');
 const kmRow=el('div');summary.append(kmRow);text(kmRow,'b','Kilometerstand: ');carValue(kmRow,s('kilometerstand'),'span','',kmText);
 const gauges=el('div','astra-gauges');columns[1].append(gauges);carGauge(gauges,s('batterij'),'Batterij');carGauge(gauges,s('brandstof'),'Brandstof');
 const details=carCard(columns[1],'astra-details');
 for(const [id,label,icon] of [[s('bereik'),'Elektrisch bereik','↝'],[s('brandstof_bereik'),'Brandstof bereik','↝'],[bin('batterij_aan_het_laden'),'Aan het laden','▣'],[bin('deuren'),'Deuren vergrendeld','▣'],[bin('motor'),'Motor actief','⏻'],[s('temperatuur'),'Buitentemperatuur','♨']]){
  const row=el('div','astra-row');details.append(row);const title=el('span','astra-row-title');row.append(title);text(title,'span',icon,'astra-row-icon');text(title,'span',label);title.onclick=()=>info(id);carValue(row,id,'b','',carStatus)
 }
 const wake=el('div','astra-row');details.append(wake);text(wake,'span','Wakker worden');carAction(wake,'Indrukken',b('wakker_worden'));
 const location=carCard(columns[1],'astra-location');const tracker='device_tracker.'+prefix+'voertuig';
 text(location,'h2','Voertuiglocatie');const mapSlot=el('div','astra-map-slot');location.append(mapSlot);
 const locationRow=el('div','astra-row');location.append(locationRow);carValue(locationRow,tracker,'span');const mapLink=text(locationRow,'a','Kaart openen');mapLink.href='/map';mapLink.target='_blank';mapLink.rel='noopener';
 const vehicle=carCard(columns[2],'astra-vehicle');
 const kmLabel=text(vehicle,'div','KILOMETERSTAND','astra-kicker');kmLabel.onclick=()=>info(s('kilometerstand'));
 const kmValue=carValue(vehicle,s('kilometerstand'),'strong','astra-km',kmText);kmValue.onclick=()=>info(s('kilometerstand'));
 const picture=el('img','astra-picture');picture.alt='Opel Astra Hybrid';
 const pictureCfg=config.car.sections?.[2]?.cards?.find(c=>c.type==='picture-elements');
 if(typeof pictureCfg?.image==='string')picture.src=pictureCfg.image;vehicle.append(picture);
 const levels=el('div','astra-levels');vehicle.append(levels);
 for(const [id,label,icon] of [[s('batterij'),'Batterij','▮'],[s('brandstof'),'Brandstof','⛽']]){
  const level=el('div','astra-level');levels.append(level);text(level,'div',icon,'astra-level-icon');carValue(level,id,'strong','',pctText);level.title=label;level.onclick=()=>info(id);
  controls.push(()=>{level.style.color=pctColor(percent(id))})
 }
 const locks=el('div','astra-locks');vehicle.append(locks);
 carAction(locks,'🔒',b('deuren_vergrendelen'),'astra-lock','Deuren vergrendelen');
 const lockState=text(locks,'span','—','astra-lock-state');
 controls.push(()=>{const st=state[bin('deuren')]?.state;setText(lockState,st==='off'?'Vergrendeld':st==='on'?'Ontgrendeld':'Onbekend');lockState.classList.toggle('locked',st==='off');lockState.classList.toggle('unlocked',st==='on')});
 carAction(locks,'🔓',b('deuren_ontgrendelen'),'astra-unlock','Deuren ontgrendelen');
 text(columns[3],'div','ABL eMH1','astra-side-label');
 const ha=parentHA();const mapCfg=config.car.sections?.[1]?.cards?.[0]?.cards?.find(c=>c.type==='map');
 // Only these optional tasks access the parent HA frontend; they cannot block rendering.
 void resolveCarBackground(grid,ha);
 void tryNativeCarMap(mapSlot,ha,mapCfg);
 refreshControls();
}
function refreshControls(){
 if(page!=='accubediening'&&page!=='laadpaal')return;
 const start=page==='laadpaal'?carControlStart:0,end=page==='laadpaal'?controls.length:Math.min(carControlStart,controls.length);
 for(let i=start;i<end;i++){try{controls[i]()}catch(e){console.warn(e)}}
}
function render(){
 if(!initialized||!loaded||document.hidden||activePointers.size||Date.now()<resumeAt)return;
 const names=page==='energiecentrale'?['overview']:page==='accubediening'?['battery','batteryDetails']:page==='technische-details'?['technicalHeader','technical']:[];
 for(const name of names){const root=views[name].root;try{patchMarkup(root,draw[name].call(root,state,hass))}catch(e){console.error(name,e);notice('Weergave niet bijgewerkt')}}
 if(page==='laadpaal'&&carNative.length){const ha=parentHA();if(ha)for(const c of carNative){try{if(c.hass!==ha.hass)c.hass=ha.hass}catch(e){console.debug('Kaartupdate niet beschikbaar',e.message)}}}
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
