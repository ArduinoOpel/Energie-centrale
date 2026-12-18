import {mountQuickbar} from './central-bar.js?v=1';
import {confirmedMode,manualSelection,sliderCommand} from './overview_power.js';
import * as draw from './drawing.js';
import {patchMarkup,suspendAnimations} from './patch.js?v=2.0.20';
const $=id=>document.getElementById(id);
const state={},views={},activePointers=new Set();
const navigationKey='woningcentrale:energiepagina';
const handledNavigation=new Set();
function requestedStartPage(){
 let selected=false;
 const frames=[window,window.top];
 for(const frame of frames){
  try{
   const raw=frame.sessionStorage.getItem(navigationKey);
   if(raw){
    const request=JSON.parse(raw);
    if(request?.page==='laadpaal'&&Number.isFinite(request.expires)&&Date.now()<=request.expires){
     const id=request.id||'legacy-'+request.expires;
     if(!handledNavigation.has(id)){selected=true;handledNavigation.add(id)}
    }
    frame.sessionStorage.removeItem(navigationKey);
   }
  }catch{}
 }
 for(const frame of frames){
  try{
   const location=frame.location,params=new URLSearchParams(location.search);
   const hash=location.hash.match(/^#laadpaal(?:-([a-z0-9-]+))?$/i);
   if(params.get('woningcentrale_page')==='laadpaal'||hash){
    const id=params.get('woningcentrale_request')||hash?.[1]||location.href;
    if(!handledNavigation.has(id)){selected=true;handledNavigation.add(id)}
   }
  }catch{}
 }
 return selected?'laadpaal':null;
}
function checkPageRequest(){
 if(!initialized||document.hidden)return;
 const target=requestedStartPage();
 if(target&&target!==page)switchPage(target);
}
let page='energiecentrale',online=false,loaded=false,polling=false,config,initialized=false,resizeFrame=0,resumeAt=0,toastTimer,carControlStart=Infinity;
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
const controls=[],overviewUpdates=[],overviewCards=[];
function numberControl(parent,id,label,range=true,manual=false,updates=controls){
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
 updates.push(update);update();return box
}
function buildOverviewControls(){
 const host=$('energiecentrale');
 for(let i=1;i<=3;i++){
  const suffix='energie_balans_fase_'+i;
  const card=el('div','overview-accu-control');card.hidden=true;host.append(card);
  const title=text(card,'b','Accu '+i,'overview-accu-title');
  const metrics=el('div','overview-accu-metrics');card.append(metrics);
  const soc=text(metrics,'strong','— %'),power=text(metrics,'span','— kW');
  const sliderRow=el('label','eb-manual-row');
  const label=text(sliderRow,'span','Vermogen');
  const slider=el('input');slider.type='range';slider.min='50';slider.max='2500';slider.step='50';slider.value='50';
  slider.setAttribute('aria-label','Handmatig vermogen accu '+i);
  const output=el('output');output.textContent='— W';sliderRow.append(slider,output);card.append(sliderRow);
  const select=el('select','overview-mode-select');select.setAttribute('aria-label','Bedrijfsmodus accu '+i);
  const unknown=text(select,'option','—');unknown.value='';unknown.disabled=true;
  for(const [value,title] of [['auto','Auto'],['charge','Laden'],['discharge','Ontladen'],['standby','Stand-by']]){
   const option=text(select,'option',title);option.value=value;
  }
  card.append(select);
  let modePending=false,powerPending=false,editingId=null,cancelledDrag=false,holdId=null,holdUntil=0;
  function canControl(){
   const auto=state['binary_sensor.'+suffix+'_auto'],rs=state['switch.'+suffix+'_rs485_control_mode'],forced=state['select.'+suffix+'_force_mode'];
   return online&&valid(auto)&&valid(rs)&&valid(forced);
  }
  function updateMode(){
   const current=confirmedMode(state,suffix),setting=manualSelection(state,suffix,current);
   const usable=canControl()&&!modePending&&!powerPending&&setting.id&&setting.value!==null;
   select.disabled=!canControl()||modePending||powerPending;
   if(!modePending)select.value=current||'';
   if(editingId&&editingId!==setting.id){editingId=null;cancelledDrag=true;}
   slider.disabled=!usable;
   setText(label,setting.label);
   slider.title=setting.id?'Stel '+setting.label.toLowerCase()+' in':'Kies Laden of Ontladen';
   slider.setAttribute('aria-label',setting.label+' accu '+i);
   if(!editingId&&(!powerPending)&&(holdId!==setting.id||Date.now()>holdUntil)){
    slider.value=String(setting.value??50);
    setText(output,setting.value===null?'— W':setting.value+' W');
   }
  }
  select.addEventListener('change',async()=>{
   const value=select.value;
   editingId=null;cancelledDrag=false;holdId=null;modePending=true;updateMode();
   try{await service('energie_balans','accu_bedrijf',{accu:i,modus:value})}catch(e){notice(e.message||'Opdracht niet bevestigd')}finally{modePending=false;updateMode()}
  });
  function beginEdit(){if(!slider.disabled){cancelledDrag=false;editingId=manualSelection(state,suffix).id}}
  slider.addEventListener('pointerdown',beginEdit);
  slider.addEventListener('keydown',beginEdit);
  slider.addEventListener('input',()=>{
   if(!editingId&&!cancelledDrag)beginEdit();
   if(editingId)setText(output,slider.value+' W');
  });
  slider.addEventListener('pointercancel',()=>{editingId=null;cancelledDrag=true;updateMode()});
  slider.addEventListener('blur',()=>{editingId=null;updateMode()});
  slider.addEventListener('change',async()=>{
   const command=cancelledDrag?null:sliderCommand(state,suffix,editingId,Number(slider.value));
   editingId=null;cancelledDrag=false;
   if(!command||!canControl()||modePending||powerPending){updateMode();return}
   powerPending=true;holdId=command.entity_id;holdUntil=Date.now()+1500;updateMode();
   try{await service('number','set_value',command)}catch(e){holdUntil=0;notice(e.message||'Vermogen niet bevestigd')}finally{powerPending=false;updateMode()}
  });
  overviewUpdates.push(updateMode);
  overviewCards.push({i,card,title,soc,power});
 }
}
function refreshOverviewControls(model){
 const svg=views.overview?.root.querySelector('svg.ec-screen');
 const ready=!!svg;
 const layout=svg?.viewBox?.baseVal;
 const portrait=layout?.width===480;
 const top=layout?.height?100*(portrait?650-103:650+20-82)/layout.height:null;
 for(const [rank,b] of model.bat.entries()){
  const ref=overviewCards[b.i];if(!ref)continue;
  ref.card.hidden=!ready;ref.card.dataset.rank=String(rank);
  if(top!==null){const position=top.toFixed(5)+'%';if(ref.card.style.top!==position)ref.card.style.top=position;}
  setText(ref.title,b.naam);
  setText(ref.soc,b.soc==null?'— %':Math.round(b.soc)+' %');
  ref.soc.classList.toggle('low',b.soc!=null&&b.soc<15);
  setText(ref.power,b.p==null?'— kW':(Math.abs(b.p)/1000).toLocaleString('nl-NL',{minimumFractionDigits:3,maximumFractionDigits:3})+' kW');
 }
 for(const update of overviewUpdates)update();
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
const headerRoot=$('energy-header');
headerRoot.addEventListener('click',e=>{
 const target=e.target.closest('[data-home],[data-info]');
 if(target?.dataset.home)switchPage('energiecentrale');
 else if(target?.dataset.info)info(target.dataset.info);
});
function drawHeader(){
 const model=draw.battery(state,hass,true);
 patchMarkup(headerRoot,draw.commonHeader.call(headerRoot,state,hass,model,online,window.innerWidth<800));
 return model
}
const rooms={};let detailControlsStart=Infinity;
function buildRoom(id,isBattery){
 const host=$(id),scroll=el('div','room-scroll'),stage=el('div','room '+(isBattery?'storage':'meters'));
 const details=el('details','room-details'),summary=text(details,'summary',isBattery?'Uitgebreide accugegevens, laadpaal en instellingen':'Vermogensverdeling, dagtotalen en diagnose');
 host.append(scroll,details);scroll.append(stage);
 const resize=()=>{if(stage.clientWidth)stage.style.fontSize=stage.clientWidth/1672*16+'px'};
 if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(resize);observer.observe(stage);stage.observer=observer}
 else window.addEventListener('resize',resize);
 const div=(p,c)=>{const a=el('div',c);p.append(a);return a};
 const status=$('page-status');
 const top=div(stage,'room-top'),art=div(stage,'room-art'),cards=div(stage,'room-cards');
 const refs=[],fixed=[];
 for(let i=0;i<3;i++){
  const box=div(top,'room-glass'),title=text(box,'b',''),value=text(box,'strong','—'),hint=text(box,'small','');
  const flow=div(art,'room-flow');flow.hidden=true;flow.style.left=[20.94,50,79.18][i]+'%';
  const display=div(art,'room-level');display.style.left=[23.48,52.61,81.72][i]+'%';
  const fill=div(display,'');
  fixed.push({title,value,hint,flow,fill});
  const card=div(cards,'room-glass room-card');
  const line=div(card,'room-title'),name=text(line,'b',isBattery?'Accu '+(i+1):'Fase L'+(i+1)),mode=text(line,'strong','—');
  const rows=div(card,'room-rows');
  const fields=(isBattery?['Opgeslagen','Temperatuur','Modbus laden','Modbus ontladen']:['Netspanning','Netstroom','Zonnepanelen','Laadpaal','Afname','Teruglevering']).map(label=>{
   const r=div(rows,'');text(r,'span',label);return text(r,'b','—')
  });
  if(isBattery){
   const b=config.batteryVariables.accus[i];
   numberControl(card,b.handmatig_laden,'Laden',true,true);
   numberControl(card,b.handmatig_ontladen,'Ontladen',true,true);
   const modes=div(card,'mode-grid');
   for(const [key,label] of [['auto','Auto'],['charge','Laden'],['standby','Stand-by'],['discharge','Ontladen']]){
    const button=btn(modes,label,()=>service('energie_balans','accu_bedrijf',{accu:i+1,modus:key}));
    controls.push(()=>{
     const suffix='energie_balans_fase_'+(i+1),auto=state['binary_sensor.'+suffix+'_auto'],rs=state['switch.'+suffix+'_rs485_control_mode'],forced=state['select.'+suffix+'_force_mode'];
     const active=key==='auto'?auto?.state==='on':auto?.state==='off'&&rs?.state==='on'&&forced?.state===key;
     button.disabled=!online||!valid(auto)||!valid(rs)||!valid(forced);
     button.classList.toggle('on',active);button.setAttribute('aria-pressed',String(active));
    })
   }
  }
  refs.push({card,name,mode,fields})
 }
 const foot=div(stage,'room-foot');
 btn(foot,isBattery?'Accugegevens en instellingen':'Verbruik en diagnose',()=>{details.open=true;render();summary.scrollIntoView({block:'center'})});
 btn(foot,'Laadpaalcentrale',()=>switchPage('laadpaal'));
 btn(foot,isBattery?'Technische details':'Accubediening',()=>switchPage(isBattery?'technische-details':'accubediening'));
 btn(foot,'⚡ Energiecentrale',()=>switchPage('energiecentrale'));
 details.addEventListener('toggle',()=>{if(details.open&&page===id)render()});
 const fmt=(v,n=0)=>Number.isFinite(v)?v.toLocaleString('nl-NL',{minimumFractionDigits:n,maximumFractionDigits:n}):'—';
 const kw=v=>fmt(v==null?null:Math.abs(v)/1000,3)+' kW';
 function update(m){
  const ok=online&&(isBattery?m.bat.every(b=>b.p!==null&&b.soc!==null):m.phases.every(p=>p.net!==null)&&m.pv!==null&&m.grid!==null);
  status.classList.toggle('ok',ok);
  setText(status,!online?'Geen verbinding':!ok?'Metingen onvolledig':isBattery?fmt(m.stored,2)+' kWh opgeslagen':'Meters beschikbaar');
  fixed.forEach(({title,value,hint,fill,flow},rank)=>{
   const b=m.bat[rank],f=m.phases[rank],ref=refs[isBattery?b.i:rank];
   const p=isBattery?b.p:[m.pv,m.siteLoad,m.grid][rank];
   const tint=isBattery?b.color:['#ffd17a','#50e7ff','#72f7ad'][rank];
   const label=isBattery?b.naam:['Zonnepanelen','Woning totaal','Openbaar net'][rank];
   setText(title,label);title.title=label;
   setText(value,isBattery?fmt(b.soc,1)+' %':kw(p));
   setText(hint,isBattery?b.mode:rank===0?(p===null?'Onbekend':p<0?'Eigen verbruik':'Productie'):rank===1?(m.estimated?'Schatting':'Incl. WP en laadpaal'):p===null?'Onbekend':p>m.limit?'Afname':p< -m.limit?'Teruglevering':'Balans');
   value.style.color=tint;
   flow.hidden=!online||p==null||Math.abs(p)<=m.limit;
   flow.classList.toggle('up',isBattery?p>0:rank===1?p>0:p<0);
   flow.style.color=tint;
   if(isBattery){
    fill.style.height=(b.soc??0)+'%';ref.card.style.order=rank;
    setText(ref.name,b.naam);ref.name.title=b.naam;setText(ref.mode,kw(b.p));ref.mode.style.color=b.color;
   }else{
    setText(ref.mode,f.net==null?'—':kw(f.net)+(f.net>m.limit?' afname':f.net< -m.limit?' terug':' balans'));
   }
   const data=isBattery?[fmt(b.energy,2)+' kWh',fmt(b.t,1)+' '+(state[b.tempid]?.attributes?.unit_of_measurement||'°C'),fmt(m.num(b.register_laden))+' W',fmt(m.num(b.register_ontladen))+' W']:[fmt(f.v,1)+' V',fmt(f.amp,2)+' A',fmt(m.pvph[rank])+' W',fmt(m.evph[rank])+' W',fmt(f.a)+' W',fmt(f.e)+' W'];
   ref.fields.forEach((v,j)=>setText(v,data[j]));
  });
 }
 rooms[id]={details,update,resize};return details
}

function buildBattery(){
 const p=buildRoom('accubediening',true);detailControlsStart=controls.length;batteryControls(surface(p,'battery',true));const status=el('div','panel');p.append(status);text(status,'h2','Automatische faseregeling – laatste opdracht/status');
 const rows=el('div');status.append(rows);controls.push(()=>{const arr=[1,2,3].map(i=>({i,name:valid(state['sensor.energie_balans_fase_'+i+'_accunaam'])?state['sensor.energie_balans_fase_'+i+'_accunaam'].state:'Accu '+i})).sort((a,b)=>a.name.localeCompare(b.name,'nl',{numeric:true}));patchMarkup(rows,arr.map(({i,name})=>'<p><b>'+safe(name)+'</b> · '+(state['binary_sensor.energie_balans_fase_'+i+'_auto']?.state==='on'?'Auto aan':'Auto uit')+' — '+safe(display('sensor.energie_balans_fase_'+i+'_status'))+'</p>').join(''))});
 surface(p,'batteryDetails');const expl=el('div','panel');p.append(expl);text(expl,'p','Regelinstellingen: Instellingen → Apps → Energiecentrale → Configuratie.');text(expl,'p',config.powerNote.replace(/[#*]/g,''));
 const grid=el('div','three');p.append(grid);for(const col of config.powerCards)for(const card of col.cards)entityCard(grid,card)
}
function setText(node,value){const next=String(value);if(node.textContent!==next)node.textContent=next}
function buildCar(){
 const parent=$('laadpaal');if(parent.children.length){parent.fitCar?.();return}
 carControlStart=controls.length;
 const scroll=el('div','ev-scroll'),stage=el('div','ev-stage');parent.append(scroll);const crop=el('div','ev-crop');scroll.append(crop);crop.append(stage);
 const resize=()=>{stage.style.fontSize=stage.clientWidth/1672*16+'px'};
 if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(resize);observer.observe(stage);stage.observer=observer}
 else window.addEventListener('resize',resize);
 parent.fitCar=resize;resize();
 const prefix='vxkf3dgxtp1078989_',car=(id,domain='sensor')=>domain+'.'+prefix+id;
 const sw='switch.abl_emh1_abl_laadpaal_ingeschakeld',current='number.abl_emh1_abl_maximale_laadstroom',status='sensor.abl_emh1_1w1108_laadstatus';
 const place=(node,x,y,w,h,size=20)=>{
  Object.assign(node.style,{left:x/1672*100+'%',top:y/941*100+'%',width:w/1672*100+'%',height:h/941*100+'%',fontSize:size/16+'em'});return node
 };
 const layer=(cls,...args)=>{const a=el('div','ev-field '+cls);stage.append(a);return place(a,...args)};
 const field=(id,cls,...pos)=>{
  const a=layer(cls,...pos);
  if(id){a.setAttribute('role','button');a.tabIndex=0;a.onclick=()=>info(id);a.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();info(id)}}}
  return a
 };
 const num=id=>valid(state[id])&&Number.isFinite(Number(state[id].state))?Number(state[id].state):null;
 const fmt=(n,d=0)=>n==null?'—':n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
 const reading=(id,cls,unit,d,...pos)=>{const node=field(id,cls,...pos);controls.push(()=>setText(node,fmt(num(id),d)+unit));return node};
 const watts=id=>{const v=num(id);if(v==null||v<0)return null;return v*(String(state[id].attributes?.unit_of_measurement).toLowerCase()==='kw'?1000:1)};
 reading(car('batterij'),'green','%',0,202,165,152,48,41);
 reading(car('brandstof'),'gold','%',0,466,165,142,48,41);
 reading(car('kilometerstand'),'cyan',' km',2,737,166,218,46,27);
 reading(car('bereik'),'cyan',' km',0,178,742,249,42,36);
 reading(car('brandstof_bereik'),'gold',' km',0,582,742,239,42,36);
 reading(car('luchttemperatuur'),'cyan',' °C',1,972,742,236,42,36);
 const badge=$('page-status');
 const power=field(status,'green',1047,165,182,48,38);
 const phases=[155,206,257].map(y=>layer('ev-phase',1379,y+6,178,34,26));
 const led=layer('ev-led',1114,307,17,45);layer('ev-dot',1014,136,29,28);
 for(const x of [379,989])layer('ev-flow',x,626,307,21);
 const doors=car('deuren','binary_sensor'),doorPanel=field(doors,'ev-door',1260,708,347,71,21);
 const shield=el('span','lock-mark');doorPanel.append(shield);
 shield.innerHTML='<svg viewBox="0 0 64 68" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32 5Q44 12 57 14V31Q57 54 32 63Q7 54 7 31V14Q19 12 32 5Z"/><g class="padlock"><path class="shut" d="M25 31V26a7 7 0 0 1 14 0v5"/><path class="open" d="M25 31V24a7 7 0 0 1 14 0"/><rect x="21" y="31" width="22" height="16" rx="2" fill="currentColor" stroke="none"/><path d="M32 37v4" stroke="#05202a" stroke-width="3"/></g><path class="unknown" d="M25 26a7 7 0 1 1 10 6q-3 2-3 6m0 7v1"/></svg>';
 const doorText=text(doorPanel,'span','Deurstatus onbekend','door-label');
 const amp=field(current,'ev-amp cyan',1464,336,108,46,29);
 const sliderBox=layer('ev-slider',1289,382,290,39);
 const slider=el('input');slider.type='range';slider.setAttribute('aria-label','Maximale laadstroom in ampère');sliderBox.append(slider);
 let editing=false,sending=false;
 slider.onpointerdown=()=>editing=true;
 slider.onpointerup=()=>{editing=false};
 slider.onpointercancel=slider.onblur=()=>{editing=false;refreshControls()};
 const paintSlider=()=>{slider.style.setProperty('--pos',(Number(slider.value)-Number(slider.min))/(Number(slider.max)-Number(slider.min))*100+'%')};
 slider.oninput=()=>{editing=true;paintSlider();setText(amp,fmt(Number(slider.value),Number(slider.step)<1?1:0)+' A')};
 slider.onchange=async()=>{editing=false;sending=true;slider.disabled=true;try{await service('number','set_value',{entity_id:current,value:Number(slider.value)})}catch(e){notice(e.message)}finally{sending=false;refreshControls()}};
 const toggle=place(switchControl(stage,sw),1294,448,278,59,25);toggle.classList.add('ev-toggle');
 const action=(label,id,x,w)=>{
  const button=place(btn(stage,'',()=>service('button','press',{entity_id:car(id,'button')})),x,838,w,73);
  button.classList.add('ev-hit');button.title=label;button.setAttribute('aria-label',label);
  controls.push(()=>{const e=state[car(id,'button')];button.disabled=!online||!e||e.state==='unavailable'});
  return button
 };
 const start=action('Voorverwarmen','start_voorconditioneren',50,272);
 action('Voorverwarmen stoppen','stop_voorconditioneren',337,193);
 action('Vergrendelen','deuren_vergrendelen',543,241);
 action('Ontgrendelen','deuren_ontgrendelen',798,240);
 const link=(label,fn,x,w)=>{const button=place(btn(stage,'',fn),x,838,w,73);button.classList.add('ev-hit');button.title=label;button.setAttribute('aria-label',label)};
 link('Voertuiglocatie',()=>{
  const id=car('voertuig','device_tracker');
  if(parentHA()?.hass.states[id]){info(id);return}
  $('dialog-title').textContent='Voertuiglocatie';
  const content=$('dialog-content');content.replaceChildren();text(content,'p',display(id));
  const map=text(content,'a','Home Assistant-kaart openen');map.href='/map';map.target='_blank';map.rel='noopener';map.style.color='#80ddff';
  $('dialog').showModal()
 },1052,262);
 link('Energiecentrale',()=>switchPage('energiecentrale'),1367,256);
 const extra=(label,fn,x,y,w,h)=>{const a=place(btn(stage,'',fn),x,y,w,h);a.classList.add('ev-hit');a.setAttribute('aria-label',label);a.title=label};
 extra('Astra en laadpaal – details',()=>{ 
  $('dialog-title').textContent='Opel Astra Hybrid · ABL eMH1';
  const content=$('dialog-content');content.replaceChildren();
  for(const [id,title] of [[status,'Laadstatus'],['sensor.abl_emh1_abl_schakelstatus','Schakelstatus'],['sensor.abl_emh1_abl_ingestelde_stroomlimiet','Stroomlimiet'],[car('motor','binary_sensor'),'Motor'],[car('temperatuur'),'Buitentemperatuur'],[car('voorconditioneren','binary_sensor'),'Voorconditioneren']]){
   const row=el('div','entity-row');content.append(row);text(row,'span',title);text(row,'b',display(id))
  }
  const wake=car('wakker_worden','button');const button=btn(content,'Auto wakker maken',()=>service('button','press',{entity_id:wake}));button.disabled=!online||!state[wake]||state[wake].state==='unavailable';
  $('dialog').showModal()
 },157,251,786,349);
 controls.push(()=>{
  const attrs=[1,2,3].map(i=>state['sensor.energie_balans_fase_'+i+'_status']?.attributes);
  const values=phases.map((node,i)=>{
   const id=attrs.find(a=>a?.p1_fase==='L'+(i+1))?.laadpaalmeter_fase;
   const v=watts(id);setText(node,fmt(v)+' W');node.classList.toggle('green',v>20);return v
  });
  const w=watts(state['sensor.energie_balans_softwareversie']?.attributes?.laadpaalmeter||'sensor.elektrameter_laadpaal_elektrameter_actief_vermogen_2')??(values.every(v=>v!==null)?values.reduce((a,b)=>a+b,0):null);
  setText(power,fmt(w===null?null:w/1000,2)+' kW');
  const charging=online&&w!==null&&w>20;
  stage.classList.toggle('charging',charging);led.classList.toggle('lit',online&&state[sw]?.state==='on');
  setText(badge,!online?'Geen verbinding':charging?'Auto aan het laden':w===null&&state[sw]?.state!=='off'?'Vermogen onbekend':state[sw]?.state==='off'?'Laadpaal uit':state[sw]?.state==='on'?'Laadpaal aan':'Status onbekend');
  const lock=state[doors]?.state;
  setText(doorText,lock==='off'?'Deuren vergrendeld':lock==='on'?'Deuren ontgrendeld':'Deurstatus onbekend');
  doorPanel.dataset.lock=lock==='off'?'locked':lock==='on'?'unlocked':'unknown';
  start.classList.toggle('active',state[car('voorconditioneren','binary_sensor')]?.state==='on');
  const a=state[current]?.attributes||{},lo=Number(a.min),hi=Number(a.max),step=Number(a.step),v=num(current);
  const ok=online&&[lo,hi,step,v].every(Number.isFinite)&&hi>lo&&step>0&&v>=lo&&v<=hi;
  slider.disabled=!ok||sending;
  if(!editing&&!sending){
   setText(amp,fmt(v,step<1?1:0)+' A');
   if(ok){slider.min=lo;slider.max=hi;slider.step=step;slider.value=v;paintSlider()}
  }
 });
 refreshControls()
}
function refreshControls(){
 if(!online&&rooms[page]){const status=$('page-status');status.classList.remove('ok');setText(status,'Geen verbinding')}
 if(page!=='accubediening'&&page!=='laadpaal')return;
 const start=page==='laadpaal'?carControlStart:0,end=page==='laadpaal'?controls.length:Math.min(carControlStart,controls.length,rooms.accubediening?.details.open?Infinity:detailControlsStart);
 for(let i=start;i<end;i++){try{controls[i]()}catch(e){console.warn(e)}}
}
function render(){
 if(!initialized||!loaded||document.hidden||activePointers.size||Date.now()<resumeAt)return;
 const model=drawHeader();
 const room=rooms[page];
 if(room){try{room.update(model)}catch(e){console.error(e);notice('Overzicht niet bijgewerkt')}}
 const names=page==='energiecentrale'?['overview']:!room?.details.open?[]:page==='accubediening'?['battery','batteryDetails']:['technical'];
 for(const name of names){const root=views[name].root;try{patchMarkup(root,draw[name].call(root,state,hass))}catch(e){console.error(name,e);notice('Weergave niet bijgewerkt')}}
 if(page==='energiecentrale')refreshOverviewControls(model);
 refreshControls()
}
function switchPage(value){
 if(!['energiecentrale','accubediening','laadpaal','technische-details'].includes(value))return;page=value;setText($('page-status'),'');$('page-status').classList.remove('ok');
 for(const id of ['energiecentrale','accubediening','laadpaal','technische-details'])$(id).hidden=id!==page;
 
 for(const v of Object.values(views))suspendAnimations(v.root,v.host.closest('section')?.hidden===true);
 rooms[value]?.resize();
 if(value==='laadpaal'){buildCar();refreshControls()}
 if(rooms[value]&&!online)refreshControls();
 window.scrollTo(0,0)
 render()
}
window.addEventListener('energy-nav',e=>switchPage(e.detail));
mountQuickbar($('quickbar'),{current:'energiecentrale',onNavigate:()=>switchPage('energiecentrale'),onError:notice});
document.addEventListener('pointerdown',e=>{if(e.composedPath().some(x=>x?.classList?.contains('scroll')))activePointers.add(e.pointerId)},{capture:true,passive:true});
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,e=>{if(activePointers.delete(e.pointerId))resumeAt=Date.now()+180},{capture:true,passive:true});
window.addEventListener('blur',()=>activePointers.clear());
async function poll(){if(document.hidden)return;checkPageRequest();if(polling)return;polling=true;try{const d=await api('states');for(const id of Object.keys(state))if(!(id in d.states))delete state[id];Object.assign(state,d.states);online=d.online;loaded=true;$('connection').textContent=online?'● Live':'● HA niet bereikbaar';$('connection').classList.toggle('off',!online);render()}catch(e){online=false;$('connection').textContent='● Verbinding verbroken';$('connection').classList.add('off');const m=drawHeader();if(page==='energiecentrale')refreshOverviewControls(m);refreshControls()}finally{polling=false}}
document.addEventListener('visibilitychange',()=>{for(const v of Object.values(views))suspendAnimations(v.root,document.hidden||v.host.closest('section')?.hidden===true);if(!document.hidden){checkPageRequest();poll()}});
window.addEventListener('pageshow',checkPageRequest);
window.addEventListener('hashchange',checkPageRequest);
window.addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(render)});
config=await fetch('./config.json').then(r=>r.json());
surface($('energiecentrale'),'overview');buildOverviewControls();buildBattery();surface(buildRoom('technische-details',false),'technical');initialized=true;drawHeader();switchPage(requestedStartPage()||page);poll();setInterval(poll,1000);
