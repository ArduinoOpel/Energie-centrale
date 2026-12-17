export async function configurationPage(root,api,back){
 root.replaceChildren();
 const node=(parent,tag,label,cls)=>{const e=document.createElement(tag);if(label)e.textContent=label;if(cls)e.className=cls;parent.append(e);return e};
 const button=(parent,label,fn)=>{const b=node(parent,'button',label);b.type='button';b.onclick=fn;return b};
 const shell=node(root,'div',null,'energy-config');
 const head=node(shell,'div',null,'energy-config-head');node(head,'h1','Configuratie Energiecentrale');button(head,'Terug naar dashboard',back);
 const status=node(shell,'p','Configuratie laden…','config-status');
 let result;
 try{result=await api('configuration')}catch(e){status.textContent=e.message;return}
 const data=result.data,cfg=data.config;
 status.textContent=result.message+' · '+(result.legacy_off?'Oude integratie uitgeschakeld':'Oude integratie nog actief of niet controleerbaar')+(result.imported?' · Bestaande instellingen lokaal geïmporteerd':'');
 const form=node(shell,'form');
 const group=(title)=>{const s=node(form,'fieldset');node(s,'legend',title);return node(s,'div',null,'config-grid')};
 function field(parent,obj,key,label,opts={}){
  const l=node(parent,'label',null,'config-field');node(l,'span',label);
  let input;
  if(opts.choices){input=node(l,'select');for(const [v,t] of opts.choices){const o=node(input,'option',t);o.value=v}input.value=String(obj[key]??'');input.onchange=()=>obj[key]=opts.numeric?Number(input.value):input.value}
  else {input=node(l,'input');input.type=opts.type||'text';if(input.type==='checkbox'){input.checked=obj[key]===true;input.onchange=()=>obj[key]=input.checked}
  else {input.value=obj[key]??'';if(input.type==='number'){for(const k of ['min','max','step'])if(opts[k]!==undefined)input[k]=opts[k]}input.oninput=()=>obj[key]=input.type==='number'?Number(input.value):input.value.trim();}}
  return input;
 }
 const act=group('Accuregelaar');
 field(act,data,'active','Interne accuregelaar inschakelen',{type:'checkbox'});
 field(act,cfg,'koppelingen_bevestigd','Ik heb accu- en meterfasekoppelingen gecontroleerd',{type:'checkbox'});
 field(act,data,'mqtt_discovery','Home Assistant MQTT-entiteiten aanmaken',{type:'checkbox'});
 field(act,data,'extra_diagnostics','Uitgebreide Modbus-diagnostiek',{type:'checkbox'});
 const meter=group('Zonnepanelen en laadpaal');
 field(meter,cfg,'zonnepanelen_totaal','PV totaal');
 field(meter,cfg,'laadpaalmeter','Laadpaal totaal');
 for(let i=1;i<=3;i++){field(meter,cfg,'zonnepanelen_l'+i,'PV fase '+i);field(meter,cfg,'laadpaalmeter_l'+i,'Laadpaal fase '+i)}
 for(const [i,row] of cfg.fasen.entries()){
  const g=group('Accu '+(i+1)+' · fysieke fase uit P1-meter');
  field(g,row,'accu_naam','Naam');
  field(g,row,'host','IP-adres of hostnaam');
  field(g,row,'device_version','Model',{choices:['E v1/v2','E v3','D','A'].map(s=>[s,s])});
  for(const [key,label,min,max] of [['port','Modbus-poort',1,65535],['unit_id','Modbus-ID',1,255],['poll_snel_s','Snelle uitlezing (s)',1,3600],['poll_langzaam_s','Langzame uitlezing (s)',1,3600],['message_wait_milliseconds','Wachttijd Modbus (ms)',80,5000]])field(g,row,key,label,{type:'number',min,max,step:1});
  field(g,row,'p1_afname','P1 afname entiteit');field(g,row,'p1_teruglevering','P1 teruglevering entiteit');field(g,row,'accumeter','Accuvermogen entiteit');
  field(g,row,'accumeter_teken','Teken accumeter',{choices:[[1,'Positief = laden'],[-1,'Positief = ontladen']],numeric:true});
  for(const [key,label] of Object.entries({spanning:'Spanning',stroom:'Stroom',frequentie:'Frequentie',afgenomen_energie:'Afgenomen energie',teruggeleverde_energie:'Teruggeleverde energie'}))field(g,row.meter_extra,key,label);
 }
 const rules=group('Regeling per fase');
 for(const [key,s] of Object.entries(result.setting_specs)){if(['hysterese','laadpaal_rustgrens'].includes(key))continue;field(rules,data.settings,key,s.label+(s.unit?' ('+s.unit+')':''),{type:'number',min:s.minimum,max:s.maximum,step:s.step})}
 node(form,'p','De netafnamegrenzen gelden per fase. De accu werkt in stappen van 50 W. Bij ongeldige meetwaarden of fasekoppelingen blokkeert de automatische regeling.','config-note');
 node(form,'p','Maak eerst een back-up, schakel de oude accu-integratie uit en herstart Home Assistant. Controleer vervolgens de gekoppelde meters, bevestig de koppelingen, schakel de interne regeling in en sla op. Herstart daarna deze add-on.','config-note');
 const actions=node(form,'div',null,'config-actions');
 const save=node(actions,'button','Opslaan');save.type='submit';const feedback=node(actions,'span',null,'config-status');
 form.onsubmit=async ev=>{ev.preventDefault();save.disabled=true;feedback.textContent='Opslaan…';try{const r=await api('configuration',{method:'POST',headers:{'Content-Type':'application/json','X-Energy-Request':'1'},body:JSON.stringify(data)});feedback.textContent=r.message;status.textContent=r.message}catch(e){feedback.textContent=e.message}finally{save.disabled=false}};
}
