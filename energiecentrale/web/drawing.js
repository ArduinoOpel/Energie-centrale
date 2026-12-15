export function overview(states,hass){
const variables={"rustgrens_w": 20, "accus": [{"naam": "Accu 1", "naam_sensor": "sensor.energie_balans_fase_1_accunaam", "ac_stroom": "sensor.energie_balans_fase_1_ac_current", "handmatig_laden": "number.energie_balans_fase_1_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_1_manual_discharge_power", "register_laden": "number.energie_balans_fase_1_set_charge_power", "register_ontladen": "number.energie_balans_fase_1_set_discharge_power", "meter": "sensor.energie_balans_fase_1_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_1_battery_soc", "temperatuur": "sensor.energie_balans_fase_1_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_1_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_1_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_1_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_1_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_1_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_1_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_1_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_1_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_1_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_1_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_1_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_1_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_1_inverter_state", "rendement": "sensor.energie_balans_fase_1_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_1_battery_power", "ac_vermogen": "sensor.energie_balans_fase_1_ac_power"}, {"naam": "Accu 2", "naam_sensor": "sensor.energie_balans_fase_2_accunaam", "ac_stroom": "sensor.energie_balans_fase_2_ac_current", "handmatig_laden": "number.energie_balans_fase_2_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_2_manual_discharge_power", "register_laden": "number.energie_balans_fase_2_set_charge_power", "register_ontladen": "number.energie_balans_fase_2_set_discharge_power", "meter": "sensor.energie_balans_fase_2_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_2_battery_soc", "temperatuur": "sensor.energie_balans_fase_2_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_2_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_2_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_2_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_2_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_2_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_2_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_2_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_2_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_2_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_2_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_2_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_2_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_2_inverter_state", "rendement": "sensor.energie_balans_fase_2_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_2_battery_power", "ac_vermogen": "sensor.energie_balans_fase_2_ac_power"}, {"naam": "Accu 3", "naam_sensor": "sensor.energie_balans_fase_3_accunaam", "ac_stroom": "sensor.energie_balans_fase_3_ac_current", "handmatig_laden": "number.energie_balans_fase_3_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_3_manual_discharge_power", "register_laden": "number.energie_balans_fase_3_set_charge_power", "register_ontladen": "number.energie_balans_fase_3_set_discharge_power", "meter": "sensor.energie_balans_fase_3_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_3_battery_soc", "temperatuur": "sensor.energie_balans_fase_3_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_3_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_3_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_3_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_3_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_3_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_3_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_3_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_3_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_3_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_3_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_3_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_3_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_3_inverter_state", "rendement": "sensor.energie_balans_fase_3_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_3_battery_power", "ac_vermogen": "sensor.energie_balans_fase_3_ac_power"}], "p1": {"afname": "sensor.esp32_p1_meter_actueel_afgenomen_vermogen", "teruglevering": "sensor.esp32_p1_meter_actueel_teruggeleverd_vermogen", "tarief": "sensor.esp32_p1_meter_actief_tarief", "fasen": [{"afname": "sensor.esp32_p1_meter_afname_l1", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l1", "spanning": "sensor.esp32_p1_meter_spanning_l1", "stroom": "sensor.esp32_p1_meter_stroom_l1"}, {"afname": "sensor.esp32_p1_meter_afname_l2", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l2", "spanning": "sensor.esp32_p1_meter_spanning_l2", "stroom": "sensor.esp32_p1_meter_stroom_l2"}, {"afname": "sensor.esp32_p1_meter_afname_l3", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l3", "spanning": "sensor.esp32_p1_meter_spanning_l3", "stroom": "sensor.esp32_p1_meter_stroom_l3"}], "afname_vandaag": null, "teruglevering_vandaag": null, "afname_tarief_1": "sensor.esp32_p1_meter_verbruik_tarief_1", "afname_tarief_2": "sensor.esp32_p1_meter_verbruik_tarief_2", "afname_totaal": "sensor.esp32_p1_meter_afname_totaal"}, "zonnepanelen": {"teken_opwek": 1, "fasen": ["sensor.elektrameter_zonnepanelen_actief_vermogen_l1", "sensor.elektrameter_zonnepanelen_actief_vermogen_l2", "sensor.elektrameter_zonnepanelen_actief_vermogen_l3"], "opwek_vandaag": "sensor.energiecentrale_pv_opwek_dag", "spanningen": ["sensor.elektrameter_zonnepanelen_spanning_l1", "sensor.elektrameter_zonnepanelen_spanning_l2", "sensor.elektrameter_zonnepanelen_spanning_l3"], "stromen": ["sensor.elektrameter_zonnepanelen_stroom_l1", "sensor.elektrameter_zonnepanelen_stroom_l2", "sensor.elektrameter_zonnepanelen_stroom_l3"], "totaal": "sensor.elektrameter_zonnepanelen_actief_vermogen", "afgenomen_totaal": "sensor.elektrameter_zonnepanelen_afgenomen_energie", "teruggeleverd_totaal": "sensor.elektrameter_zonnepanelen_teruggeleverde_energie"}, "warmtepomp": {"vermogen": "sensor.daikin_altherma_4_opgenomen_vermogen", "thermisch_vermogen": "sensor.daikin_altherma_4_thermisch_vermogen_warmtepomp", "cop": null, "modus": "sensor.daikin_altherma_4_actuele_bedrijfsstatus", "aanvoer": null, "retour": null, "buiten": null, "bron": null}, "boiler": {"vermogen": null, "temperatuur_boven": "sensor.warmtepomp_regeling_pt1000_1", "temperatuur_midden": "sensor.daikin_altherma_4_boilertemperatuur", "temperatuur_onder": null, "setpoint": null, "modus": "sensor.daikin_altherma_4_actuele_bedrijfsstatus", "bron": null}, "nominaal_aansluiting_a": null, "verlichting": {"woonkamer": "light.woonkamer_woonkamer", "buiten_voordeur": "light.buiten_voorzijde_buiten_voorzijde", "badkamer": "light.badkamer_badkamer"}};

const cfg = JSON.parse(JSON.stringify(variables));
// Discover P1 phase sensors only when the name, phase and unit match uniquely.
const p1find=(phase,kind)=>{const unit=kind==='spanning'?['v']:kind==='stroom'?['a']:['w','kw'];const words={spanning:/spanning|voltage/,stroom:/stroom|current/,afname:/afgenomen|afname|import|consumption/,teruglevering:/teruggeleverd|teruglevering|export|production/};const matches=Object.keys(states).filter(id=>id.startsWith('sensor.esp32_p1_meter_')&&new RegExp('(?:^|_)l'+phase+'(?:_|$)').test(id)&&words[kind].test(id)&&unit.includes(String(states[id].attributes.unit_of_measurement||'').toLowerCase()));return matches.length===1?matches[0]:null;};
cfg.p1.fasen.forEach((f,i)=>{for(const kind of ['afname','teruglevering','spanning','stroom']) if(!f[kind])f[kind]=p1find(i+1,kind);});
const resolve = id => { if(!id)return null; const valid=k=>states[k]&&!['unknown','unavailable',''].includes(String(states[k].state)); if(valid(id))return id; const prefixes=['elektrameter_zonnepanelen','thuisaccu_1','thuisaccu_2','thuisaccu_3']; const prefix=prefixes.find(p=>id.startsWith('sensor.'+p+'_')); if(!prefix)return states[id]?id:null; const base='sensor.'+prefix+'_'; const field=id.slice(base.length); const candidates=[id,base+'elektrameter_'+field,base+prefix+'_'+field]; const keys=Object.keys(states).filter(k=>valid(k)&&candidates.some(c=>k===c||(k.startsWith(c+'_')&&/^\d+$/.test(k.slice(c.length+1))))); return keys.length===1?keys[0]:states[id]?id:null; };
const st = id => {const k=resolve(id);return k?states[k]:undefined;};
const num = id => { const s = st(id); if (!s || String(s.state).trim() === '' || !Number.isFinite(Number(s.state))) return null; return Number(s.state); };
const power = id => { const n = num(id); if(n === null) return null; const u = String(st(id).attributes.unit_of_measurement || '').toLowerCase(); return u === 'kw' ? n*1000 : u === 'w' ? n : null; };
const fmt = (n,d=0) => n === null ? '—' : n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
const kw = n => n === null ? '— kW' : fmt(n/1000,3)+' kW';
const watts = n => n === null ? '— W' : fmt(Math.abs(n))+' W';
const total = a => a.every(x=>x!==null) ? a.reduce((x,y)=>x+y,0) : null;
const mul = (a,b) => a===null?null:a*b;
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const limit = Number(cfg.rustgrens_w);
const pick = (explicit, anchor, type) => {
  if(explicit) return explicit;
  const match=anchor.match(/^(.*)_ac_stroom(_\d+)?$/); if(!match) return null;
  const [_,prefix,suffix=''] = match;
  const names = type==='soc' ? ['battery_soc','battery_state_of_charge','soc','batterij_soc','accu_soc','batterij_laadstatus','batterij_laadniveau','laadniveau','laadstatus','state_of_charge','batterij_lading','accu_laadniveau','batterij_percentage','accu_percentage','batterij_capaciteit','batterij_laadpercentage','accu_laadpercentage'] : ['battery_temperature','battery_temp','batterij_temperatuur','accu_temperatuur','temperatuur_batterij'];
  const valid = id => { const s=st(id); if(!s) return false; const unit=s.attributes.unit_of_measurement; return type==='soc'?unit==='%': ['°C','°F'].includes(unit); };
  for(const name of names){const id=prefix+'_'+name+suffix; if(valid(id)) return id;}
  const re=type==='soc'? /(?:\bsoc\b|state.of.charge|laadniveau|laadpercentage|laadstatus|charge.level|battery.level|batterij.lading)/i : /(?:battery|batterij|accu).*(?:temp|temperatuur)|(?:temp|temperatuur).*(?:battery|batterij|accu)/i;
  const candidates=Object.keys(states).filter(id=>id.startsWith(prefix+'_') && (suffix?id.endsWith(suffix):!/_\d+$/.test(id)) && valid(id)).filter(id=>{const s=st(id);const name=id.slice(prefix.length+1, suffix?-suffix.length:undefined).replace(/_/g,' ');return re.test(name+' '+(s.attributes.friendly_name||'')) && !/(?:min|max|minimum|maximum|target|doel|reserve|limit|grens|drempel|alarm|warning)/i.test(name);});
  return candidates.length===1 ? candidates[0] : null;
};
const bat=cfg.accus.map((b,i)=>{
  const configuredName=st(b.naam_sensor)?.state;
  const naam=configuredName && !['unknown','unavailable'].includes(configuredName) ? configuredName : b.naam;
  const socid=pick(b.soc,b.ac_stroom,'soc'), tempid=b.temperatuur;
  let soc=num(socid); if(soc!==null&&(soc<0||soc>100))soc=null;
  const p=mul(power(b.meter),b.teken_laden); const ac=num(b.meter_stroom) ?? num(b.ac_stroom); const t=num(tempid);
  const forced=st('select.energie_balans_fase_'+(i+1)+'_force_mode')?.state;
  const autoReady=st('binary_sensor.energie_balans_fase_'+(i+1)+'_auto')?.state==='on' && ((forced==='discharge' && num(b.register_ontladen)===0)||(forced==='charge' && num(b.register_laden)===0));
  const mode=p===null?'Onbekend':p>limit?'Laden':p< -limit?'Ontladen':autoReady?'Auto gereed':'Stand-by';
  const color=p===null?'#8293a8':p>limit?'#36dfb0':p< -limit?'#ffb65e':'#8fa6c3';
  const cap=num(b.capaciteit_sensor) ?? b.capaciteit_kwh; const energy=num(b.opgeslagen) ?? (soc===null?null:soc*cap/100); return {...b,naam,fase:st(b.naam_sensor)?.attributes?.p1_fase||null,capaciteit_kwh:cap,i,soc,socid,t,tempid,p,ac,mode,color,energy};
}).sort((a,b)=>a.naam.replace(/ · (?:L[123]|Fase onbekend)$/,'').localeCompare(b.naam.replace(/ · (?:L[123]|Fase onbekend)$/,''),'nl',{numeric:true,sensitivity:'base'})||a.i-b.i);
const pvph=cfg.zonnepanelen.fasen.map((id,i)=>{const mapped="sensor.energie_balans_zonnepanelen_l"+(i+1)+"_vermogen";return mul(power(states[mapped]?mapped:id),cfg.zonnepanelen.teken_opwek);});
const pv=mul(power(cfg.zonnepanelen.totaal),cfg.zonnepanelen.teken_opwek) ?? total(pvph); const gridIn=power(cfg.p1.afname), gridOut=power(cfg.p1.teruglevering);
const grid=gridIn===null||gridOut===null?null:gridIn-gridOut;
const bp=total(bat.map(b=>b.p));
const ch=total(bat.map(b=>b.p===null?null:Math.max(0,b.p)));
const dis=total(bat.map(b=>b.p===null?null:Math.max(0,-b.p)));
const wpTotal=power(cfg.warmtepomp.vermogen);
const modeRaw=String(st(cfg.warmtepomp.modus)?.state||'').toLowerCase().replace(/_/g,' ');
const isWW=/tapwater|sanitair|domestic hot water|\bdhw\b|warm water|\bsww\b|\bww\b|boiler/.test(modeRaw);
const isCV=/ruimteverwarming|space heating|\bcv\b|verwarmen|heating|koelen|cooling/.test(modeRaw)&&!isWW;
const dedicatedBoiler=power(cfg.boiler.vermogen);
const shared= !cfg.boiler.vermogen;
const hpPower=shared&&isWW&&wpTotal!==null?0:wpTotal;
const boilerPower=shared?(wpTotal===null?null:isWW?wpTotal:isCV||Math.abs(wpTotal)<=limit?0:null):dedicatedBoiler;
const stored=total(bat.map(b=>b.energy)); const capacity=bat.reduce((a,b)=>a+b.capaciteit_kwh,0);
const soc=stored===null?null:stored/capacity*100;
const partialBP=bat.reduce((sum,b)=>sum+(b.p??0),0);
const estimated=bp===null;
const siteLoad=pv===null||grid===null?null:pv+grid-partialBP;
const knownHeatLoads=wpTotal===null?null:shared?wpTotal:dedicatedBoiler===null?null:wpTotal+dedicatedBoiler;
const evph=[1,2,3].map(n=>{
  const status=[1,2,3].map(i=>states['sensor.energie_balans_fase_'+i+'_status']?.attributes).find(a=>a?.p1_fase==='L'+n);
  const w=power(status?.laadpaalmeter_fase);
  return w===null||w<0?null:w;
}); const evTotal=power(states['sensor.energie_balans_softwareversie']?.attributes?.laadpaalmeter); const evPower=evTotal!==null&&evTotal>=0?evTotal:total(evph);
const home=siteLoad===null||knownHeatLoads===null||evPower===null?null:siteLoad-knownHeatLoads-evPower;
const homeValid=home!==null&&home>=-limit; const load=homeValid?Math.max(0,home):null;
const homeLabel=estimated?'Schatting · ontbrekende accumetingen inbegrepen':'Exclusief verwarming, accu’s en laadpaal';
const homeKW=(estimated&&load!==null?'≈ ':'')+kw(load);
const hpMode=wpTotal===null?'Onbekend':isWW?'Tapwaterbedrijf':isCV?'CV / ruimtebedrijf':wpTotal>limit?'Actief · modus onbekend':'Stand-by';
const boilerMode=shared?(isWW?'Via warmtepomp · tapwater':isCV?'Geen tapwaterbedrijf':'Modus onbekend'):boilerPower===null?'Onbekend':boilerPower>limit?'Verwarmen':'Stand-by';
const heatTotal=knownHeatLoads;
const warnings=[];
if(pv===null)warnings.push('PV-totaal ontbreekt: controleer L1, L2 en L3.');
if(pv!==null&&pv< -limit)warnings.push('PV meet netto afname; controleer de meetrichting bij productie overdag.');
if(grid===null)warnings.push('P1: actueel afname- en/of terugleververmogen ontbreekt.');
if(bp===null)warnings.push('Een of meer accumeters ontbreken. Overige woning bevat dan ook het onbekende netto accuvermogen; dit is geen exacte woningmeting.');
if(wpTotal===null)warnings.push('Daikin elektrisch vermogen ontbreekt of is niet beschikbaar.');
if(shared&&wpTotal!==null&&!isWW&&!isCV&&Math.abs(wpTotal)>limit)warnings.push('WP-verbruik is bekend, maar CV/tapwatermodus niet herkend; geen aparte boilertoerekening.');
if(bat.some(b=>b.soc===null))warnings.push('SOC ontbreekt bij '+bat.filter(b=>b.soc===null).map(b=>b.naam).join(', ')+'. Vul zo nodig de SOC-entiteit in.');
if(home!==null&&!homeValid)warnings.push('Energiebalans is negatief: controleer meetrichtingen of de warmtepomp/boiler-sensoren.');


const reading=(id,unit)=>{let n=num(id);if(n===null)return null;let u=String(st(id).attributes.unit_of_measurement||'');if(unit==='kWh'&&u==='Wh')return n/1000;return u.toLowerCase()===unit.toLowerCase()?n:null;};
const day=id=>reading(id,'kWh');

const p1DayEntity=cfg.p1.afname_vandaag || ['sensor.esp32_p1_meter_afname_vandaag','sensor.esp32_p1_meter_verbruik_vandaag','sensor.energiecentrale_netafname_dag','sensor.energiecentrale_netafname_vandaag'].find(id=>day(id)!==null);
const p1DailyDirect=day(p1DayEntity);
const p1Counter=(preferred,pattern)=>{
 const ok=id=>id&&day(id)!==null&&['total_increasing','total'].includes(String(states[id]?.attributes?.state_class||'total_increasing'));
 if(ok(preferred))return preferred;
 const matches=Object.keys(states).filter(id=>id.startsWith('sensor.esp32_p1_meter_')&&pattern.test(id)&&ok(id));
 return matches.length===1?matches[0]:null;
};
const p1T1=p1Counter(cfg.p1.afname_tarief_1,/(?:verbruik|afname|afgenomen|import)_(?:tarief_?1|t1)(?:_\d+)?$/);
const p1T2=p1Counter(cfg.p1.afname_tarief_2,/(?:verbruik|afname|afgenomen|import)_(?:tarief_?2|t2)(?:_\d+)?$/);
const p1Total=p1Counter(cfg.p1.afname_totaal,/(?:afname_totaal|totaal_afgenomen_energie|afgenomen_energie_totaal|energy_import_total)(?:_\d+)?$/);
const p1Counters=p1T1&&p1T2?[p1T1,p1T2]:p1Total?[p1Total]:[];
const dayHass=typeof hass!=='undefined'?hass:this.hass;
const p1Zone=dayHass?.config?.time_zone||Intl.DateTimeFormat().resolvedOptions().timeZone;
const partsAt=(ms)=>{
 const ps=new Intl.DateTimeFormat('en-GB',{timeZone:p1Zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(ms));
 return Object.fromEntries(ps.filter(p=>p.type!=='literal').map(p=>[p.type,+p.value]));
};
const p1Now=Date.now(),p1Today=partsAt(p1Now),p1LocalDay=Date.UTC(p1Today.year,p1Today.month-1,p1Today.day);
let p1Midnight=p1LocalDay;
for(let i=0;i<3;i++){const a=partsAt(p1Midnight);p1Midnight+=p1LocalDay-Date.UTC(a.year,a.month-1,a.day,a.hour,a.minute,a.second);}
const p1CacheKey=p1Midnight+'|'+p1Counters.join(',');
if(!this.__ecP1Day108||this.__ecP1Day108.key!==p1CacheKey)this.__ecP1Day108={key:p1CacheKey,base:null,loading:false,next:0};
const p1Cache=this.__ecP1Day108;
if(p1DailyDirect===null&&p1Counters.length&&typeof dayHass?.callApi==='function'&&!p1Cache.base&&!p1Cache.loading&&p1Now>=p1Cache.next){
 p1Cache.loading=true;p1Cache.next=p1Now+60000;
 // REST history returns the state at the beginning of the requested period.
 // Only request the first minute (not all daily samples).
 const start=new Date(p1Midnight).toISOString(),end=new Date(Math.min(p1Now,p1Midnight+60000)).toISOString();
 const route='history/period/'+encodeURIComponent(start)+'?filter_entity_id='+encodeURIComponent(p1Counters.join(','))+'&end_time='+encodeURIComponent(end)+'&minimal_response&no_attributes';
 Promise.resolve().then(()=>dayHass.callApi('GET',route)).then(series=>{
  if(!Array.isArray(series))return;
  const baseline=p1Counters.map(id=>{
   const rows=series.find(group=>Array.isArray(group)&&group[0]?.entity_id===id);
   if(!rows?.length)return null;
   // Refuse to use a reading taken only after midnight as the day's starting value.
   const first=rows[0],stamp=Date.parse(first.last_changed||first.last_updated||'');
   const n=Number(first.state);
   if(!Number.isFinite(stamp)||stamp>p1Midnight+1000||!Number.isFinite(n)||String(first.state).trim()==='')return null;
   return String(states[id]?.attributes?.unit_of_measurement||'').toLowerCase()==='wh'?n/1000:n;
  });
  if(baseline.every(n=>n!==null))p1Cache.base=baseline;
 }).catch(()=>{}).finally(()=>{p1Cache.loading=false;});
}
const p1DayEnergy=p1DailyDirect!==null?p1DailyDirect:p1Cache.base&&p1Counters.every((id,i)=>day(id)!==null&&day(id)>=p1Cache.base[i])?p1Counters.reduce((sum,id,i)=>sum+day(id)-p1Cache.base[i],0):null;

const pvDays=day(cfg.zonnepanelen.opwek_vandaag),importDay=p1DayEnergy,chargedDay=total(bat.map(b=>day(b.geladen_vandaag))),dischargedDay=total(bat.map(b=>day(b.ontladen_vandaag)));
const charging=bat.filter(b=>b.p!==null&&b.p>limit).length,discharging=bat.filter(b=>b.p!==null&&b.p< -limit).length;
const headerStatusText=bp===null?'Meetdata onvolledig':charging&&discharging?'Gemengd bedrijf':charging?'Accu’s laden':discharging?'Accu’s ontladen':'Energiebeheer actief';
const accent=bp===null?'#ffc166':charging?'#51e2a5':discharging?'#ffc16d':'#58e2ab';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)), safe=esc;
const digitalClock=new Date().toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
const t=(x,y,v,size=20,color='#f2f7ff',weight=500,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${color}" stroke="#091421" stroke-opacity=".35" stroke-width=".6" paint-order="stroke">${esc(v)}</text>`;
const kw2=n=>n===null||!Number.isFinite(n)?'— kW':fmt(n/1000,3)+' kW';
const kwh2=n=>n===null||!Number.isFinite(n)?'— kWh':fmt(n,2)+' kWh';
const hits=[];
const historyHit=(x,y,w,h,id)=>{const actual=resolve(id);if(actual)hits.push({x,y,w,h,kind:'entity',value:actual,header:true});return '';};
const hit=(x,y,w,h,kind,value)=>{if(value)hits.push({x,y,w,h,kind,value,header:false});return '';};
const hitSvg=(isHeader=false)=>hits.filter(h=>h.header===isHeader).map(h=>`<rect x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" rx="7" fill="#ffffff" fill-opacity="0.001" stroke="none" data-energy-kind="${h.kind}" data-energy-value="${esc(h.value)}" style="cursor:pointer;pointer-events:all;touch-action:manipulation" role="button" aria-label="${esc(h.value)}"/>`).join('');
// Support native mouse and touchscreen taps without triggering a command during redraw.
if(!this.__ec3dClick){
  this.__ec3dClick=e=>{
    const el=e.composedPath?.().find(x=>x?.getAttribute?.('data-energy-kind'));
    if(!el)return;
    const kind=el.getAttribute('data-energy-kind'),value=el.getAttribute('data-energy-value');
    e.stopPropagation();
    if(kind==='entity'){
      const h=this.hass||hass;if(!h?.states?.[value])return;
      el.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId:value},bubbles:true,composed:true}));
    }else if(kind==='nav'){window.dispatchEvent(new CustomEvent('energy-nav',{detail:value}));}
  };
  if(typeof this.addEventListener==='function')this.addEventListener('click',this.__ec3dClick,true);
}

const icon=(kind,x,y,c='#b6e4ff',size=28)=>{
 const p={moon:'M20 2C10 1 4 7 4 14C4 22 12 28 20 25C23 24 25 22 26 19C15 21 9 10 20 2Z',cloud:'M6 22C2 22 1 19 1 16C1 12 4 10 8 10C9 5 15 3 19 7C23 7 25 10 25 13C29 14 29 22 23 22Z',sun:'M14 5V1M14 27V23M1 14H5M23 14H27M5 5L8 8M20 20L23 23M5 23L8 20M20 8L23 5M14 7A7 7 0 1 1 13.99 7Z',house:'M2 14L14 3L26 14M6 12V26H22V12M11 26V18H17V26',grid:'M6 27L12 3H16L22 27M8 19H20M10 11H18M5 9H23M3 16H25M8 19L22 27M20 19L6 27',bolt:'M16 1L4 16H13L11 28L25 11H16Z',heat:'M5 27Q0 21 5 15T5 2M14 27Q9 21 14 15T14 2M23 27Q18 21 23 15T23 2',car:'M3 15L7 7H21L25 15V23H3ZM7 23V26M21 23V26M3 15H25M7 19H10M18 19H21',battery:'M8 2H20V6H23V26H5V6H8ZM9 11H19M9 16H19M9 21H19',leaf:'M4 25Q7 15 20 10M5 20Q0 8 15 7Q23 7 26 2Q27 20 14 22Q9 23 5 20',gear:'M14 3L17 4L20 2L25 7L23 10L24 13L27 14L25 21L21 21L18 24L18 27H10L10 24L7 21L3 21L1 14L4 13L5 10L3 7L8 2L11 4ZM14 9A5 5 0 1 1 13.99 9Z'};
 return `<g transform="translate(${x} ${y}) scale(${size/28})" stroke="${c}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${p[kind]||p.bolt}"/></g>`;
};
const luminousIcon=(kind,x,y,col,size)=>`<g filter="url(#ecIconGlow)" opacity=".8">${icon(kind,x,y,col,size)}</g>${icon(kind,x,y,col,size)}`;
const pvStatusIcon=(x,y,size)=>pv===null?'':pv<=0?luminousIcon('moon',x,y,'#d7e8f8',size):pv>700?luminousIcon('sun',x,y,orange,size):luminousIcon('cloud',x,y,'#d5e0ea',size);
const branchFlow=(d,length,p,col,reverse=false)=>{
 if(p===null||Math.abs(p)<=limit||length<=0)return '';
 const speed=64,gap=124,count=Math.max(1,Math.ceil(length/gap)),dur=count*gap/speed,visible=Math.min(1,length/(speed*dur)),pause=visible<.999999;
 const now=Date.now()/1000;
 const horizontal=/H/.test(d), small=!horizontal&&length<25;
 const core=horizontal?13.5:small?6.2:8.5, glow=horizontal?21:small?9:13, maskWidth=horizontal?21:small?9:12.5;
 const stroke=`<path d="${d}" stroke="${col}" stroke-width="${glow}" opacity=".72" filter="url(#ecFlowGlow)" fill="none"/><path d="${d}" stroke="${col}" stroke-width="${core}" fill="none"/><path d="${d}" stroke="#ffffff" stroke-width="${horizontal?2.1:1.45}" opacity=".8" fill="none" transform="${horizontal?'translate(0 -3.2)':'translate(-1.6 0)'}"/>`;
 const arrowPath=horizontal?'M-10.5 -5.8L-3.1 0L-10.5 5.8M.4 -5.8L7.8 0L.4 5.8':'M-8 -4L-3 0L-8 4M.3 -4L5.3 0L.3 4';

 const arrows=Array.from({length:count},(_,i)=>{
 const phase=((now+i*gap/speed)%dur+dur)%dur,tt=visible.toFixed(7),time=`dur="${dur.toFixed(7)}s" begin="-${phase.toFixed(7)}s" repeatCount="indefinite"`;
 const motion=pause?`keyPoints="${reverse?'1;0;0':'0;1;1'}" keyTimes="0;${tt};1" calcMode="linear" rotate="${reverse?'auto-reverse':'auto'}"`:`keyPoints="${reverse?'1;0':'0;1'}" keyTimes="0;1" calcMode="linear" rotate="${reverse?'auto-reverse':'auto'}"`;
 return `<g><animateMotion path="${d}" ${time} ${motion}/>${pause?`<animate attributeName="opacity" ${time} values="1;0;0" keyTimes="0;${tt};1" calcMode="discrete"/>`:''}<path d="${arrowPath}" stroke="#fff" stroke-width="${horizontal?4.6:3.1}" opacity=".58" filter="url(#ecIconGlow)" fill="none"/><path d="${arrowPath}" stroke="#fff" stroke-width="${horizontal?2.8:2.1}" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`;
 }).join('');
 const maskId='ecMask'+d.replace(/[^0-9]/g,'');
 return `<g pointer-events="none"><defs><mask id="${maskId}" maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941"><path d="${d}" stroke="white" stroke-width="${maskWidth}" stroke-linecap="butt" fill="none"/></mask></defs><g mask="url(#${maskId})">${stroke}${arrows}</g></g>`;
};
const green='#45ef91',cyan='#39c9ff',orange='#ffc65b',white='#eaf4fb';
// "p" = positive electrical injection into the bus; negative withdrawal. Physical branches are drawn from device to bus.
// The heat pump includes tapwater electricity since no separate boiler is pictured.
const deviceBranches=[
 {x:421,y:318,end:333,p:pv,c:orange,top:true},
 {x:302,y:429,end:405,p:wpTotal===null?null:-wpTotal,c:green,top:false},
 {x:650,y:429,end:405,p:evPower===null?null:-evPower,c:green,top:false},
 {x:830,y:317,end:333,p:load===null||estimated?null:-load,c:green,top:true},
 {x:1328,y:317,end:333,p:grid,c:cyan,top:true},
 ...bat.map((b,i)=>({x:[1006,1247,1483][i],y:429,end:405,p:b.p===null?null:-b.p,c:b.p!==null&&b.p< -limit?orange:green,top:false}))
];
const lines=deviceBranches.map(b=>branchFlow(`M${b.x} ${b.y}V${b.end}`,Math.abs(b.y-b.end),b.p,green,b.p!==null&&b.p<0)).join('');
// Bus direction is the algebraic sum of the injections to the left of each interval.
// Never invent horizontal flow if a meter is unavailable or the house value is estimated.
const nodes=[{x:302,p:wpTotal===null?null:-wpTotal},{x:421,p:pv},{x:650,p:evPower===null?null:-evPower},{x:830,p:load===null||estimated?null:-load},{x:1006,p:bat[0].p===null?null:-bat[0].p},{x:1247,p:bat[1].p===null?null:-bat[1].p},{x:1328,p:grid},{x:1483,p:bat[2].p===null?null:-bat[2].p}];
const busValid=nodes.every(n=>n.p!==null);
const busLines=busValid?nodes.slice(0,-1).map((n,i)=>{
 const flow=nodes.slice(0,i+1).reduce((a,b)=>a+b.p,0),left=n.x+27,right=nodes[i+1].x-27;
 const color=green;
 // The AC plaque is a physical cover; clip both left and right visible tracks.
 return [[left,Math.min(right,751)],[Math.max(left,909),right]].filter(([l,r])=>r>l).map(([l,r])=>branchFlow(`M${l} 369H${r}`,r-l,flow,color,flow<0)).join('');
}).join(''):'';
const names=b=>String(b.naam||'Accu');
const batteryBar=(b,i)=>{
 let x=[1034,1261,1490][i],top=510,cellH=8,gap=1.5;
 const fill=b.soc===null?'#4c6575':b.soc<15?'#ff6655':b.soc<30?'#ffbf57':'#63ff64';
 return Array.from({length:10},(_,k)=>{
 let frac=b.soc===null?0:clamp(b.soc/10-k,0,1),y=598-k*(cellH+gap);
 return `<rect x="${x}" y="${y}" width="28" height="${cellH}" rx="1.5" fill="#172d24" stroke="#263b34" stroke-width=".5"/>${frac>0?`<rect x="${x}" y="${y+cellH*(1-frac)}" width="28" height="${cellH*frac}" rx="1.2" fill="${fill}" opacity=".95" filter="url(#ecBatteryGlow)"/><rect x="${x}" y="${y+cellH*(1-frac)}" width="28" height="${Math.max(.5,cellH*frac*.28)}" rx="1" fill="#e1ffb7" opacity=".7"/>`:''}`;
 }).join('')+(b.soc===null?t(x+14,563,'—',19,'#9babb4',600):'');
};
const batteryPlate=(b,i)=>{
 const x=[921,1157,1393][i],w=200;
 const name=names(b),size=name.length>17?Math.max(11,17- (name.length-17)*.45):17;
 const label=b.p===null?'—':kw2(Math.abs(b.p));
 return `${luminousIcon('battery',x+13,669,b.color,27)}${t(x+51,675,name,size,white,650,'start')}
 ${t(x+51,705,b.soc===null?'— %':fmt(b.soc,0)+'%',27,b.soc===null?'#aab5bf':b.soc<15?'#ff786a':green,700,'start')}
 ${t(x+w-14,696,label,16,white,650,'end')}${t(x+w-14,713,b.mode,11,b.color,500,'end')}
 ${hit(x,650,w,73,'nav','accubediening')}${hit(x+12,435,w-24,205,'nav','accubediening')}`;
};
const phases=cfg.p1.fasen.map((f,i)=>{
 const a=power(f.afname),e=power(f.teruglevering),net=a===null||e===null?null:a-e,x=[22,220,415][i],v=reading(f.spanning,'V');
 return `${luminousIcon('bolt',x+25,769,'#a8e9ff',28)}${t(x+69,784,'L'+(i+1),19,white,700,'start')}${t(x+69,809,fmt(v,1)+' V',20,white,650,'start')}${t(x+69,835,kw2(net),20,net!==null&&net< -limit?green:orange,700,'start')}${hit(x,754,185,105,'nav','technische-details')}`;
}).join('');
const kpi=(x,w,label,val,col,kind)=>`${luminousIcon(kind,x+21,772,col,28)}${t(x+64,785,label,17,white,500,'start')}${t(x+64,824,val,29,col,700,'start')}${hit(x,754,w,105,'nav','technische-details')}`;

const batteryExtra=(b)=>[
 ['Temperatuur',b.t===null?'— °C':fmt(b.t,1)+' °C','#d8eaf5'],
 ['Opgeslagen',kwh2(b.energy),'#d8eaf5'],
 ['Geladen vandaag',kwh2(day(b.geladen_vandaag)),orange],
 ['Ontladen vandaag',kwh2(day(b.ontladen_vandaag)),green]
];
const batteryKpi=(b,i)=>{
 const x=[881,1145,1410][i],w=[251,251,242][i],col=[cyan,orange,green][i],name=names(b);
 const size=Math.max(11,Math.min(17,2200/(name.length*7+1)));
 return `${luminousIcon('battery',x+11,759,col,19)}${t(x+38,773,name,size,white,650,'start')}
 ${batteryExtra(b).map(([label,value,color],j)=>{
   const xx=x+13+(j%2)*(w/2),yy=788+Math.floor(j/2)*30;
   return `${t(xx,yy,label,12.5,'#c7dce9',500,'start')}${t(xx,yy+16,value,18,color,700,'start')}`;
 }).join('')}
 ${hit(x,754,w,105,'nav','technische-details')}`;
};

// Find the installed Home Assistant weather entity automatically.
// Prefer Home/forecast_home and entities capable of returning daily forecasts.
const whass=typeof hass!=='undefined'?hass:this.hass;
const weatherEntities=Object.values(states).filter(e=>e?.entity_id?.startsWith('weather.') && !['unknown','unavailable'].includes(e.state));
const preferredWeather=['weather.forecast_home','weather.home','weather.thuis'];
const dailyWeather=weatherEntities.filter(e=>(Number(e.attributes?.supported_features)||0)&1);
const weatherPool=dailyWeather.length?dailyWeather:weatherEntities;
const weatherEntity=preferredWeather.map(id=>weatherPool.find(e=>e.entity_id===id)).find(Boolean)||weatherPool[0]||null;
const weatherId=weatherEntity?.entity_id;
const weatherNow=Date.now();
const weatherZone=whass?.config?.time_zone||Intl.DateTimeFormat().resolvedOptions().timeZone;
const dayParts=date=>{
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:weatherZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
  return Object.fromEntries(parts.filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
};
const weatherDateKey=date=>{
  if(typeof date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(date))return date;
  const dt=new Date(date);
  if(!Number.isFinite(dt.getTime()))return '';
  const d=dayParts(dt);return d.year+'-'+d.month+'-'+d.day;
};
const weatherToday=dayParts(new Date(weatherNow));
const weatherHour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:weatherZone,hour:'2-digit',hourCycle:'h23'}).format(new Date(weatherNow)));
const weatherTomorrow=weatherHour>=18;
const weatherTargetDate=new Date(Date.UTC(Number(weatherToday.year),Number(weatherToday.month)-1,Number(weatherToday.day)+(weatherTomorrow?1:0)));
const weatherTargetKey=weatherTargetDate.toISOString().slice(0,10);
if(!this.__energyWeather41 || this.__energyWeather41.id!==weatherId)this.__energyWeather41={id:weatherId,items:[],next:0,loading:false,fetched:0};
const weatherCache=this.__energyWeather41;
// A read-only service call every 30 minutes at most, not each clock redraw.
// Failed requests retry after 10 minutes; old cache is not displayed indefinitely.
if(weatherId && typeof whass?.callWS==='function' && !weatherCache.loading && weatherNow>=weatherCache.next){
  weatherCache.loading=true;
  weatherCache.next=weatherNow+600000;
  Promise.resolve().then(()=>whass.callWS({
    type:'call_service',domain:'weather',service:'get_forecasts',
    service_data:{type:'daily'},target:{entity_id:weatherId},return_response:true
  })).then(result=>{
    const response=result?.response||result?.result?.response||result;
    const items=response?.[weatherId]?.forecast;
    if(Array.isArray(items)&&items.length){
      weatherCache.items=items;weatherCache.fetched=Date.now();weatherCache.next=Date.now()+1800000;
    }
  }).catch(()=>{}).finally(()=>{weatherCache.loading=false;});
}
// Hourly rain data is cached independently; daily forecast remains the fallback.
if(weatherId && typeof whass?.callWS==='function' && ((Number(weatherEntity?.attributes?.supported_features)||0)&2) && !weatherCache.hourlyLoading && weatherNow>=(weatherCache.hourlyNext||0)){
  weatherCache.hourlyLoading=true;weatherCache.hourlyNext=weatherNow+600000;
  Promise.resolve().then(()=>whass.callWS({
    type:'call_service',domain:'weather',service:'get_forecasts',
    service_data:{type:'hourly'},target:{entity_id:weatherId},return_response:true
  })).then(result=>{
    const response=result?.response||result?.result?.response||result;
    const items=response?.[weatherId]?.forecast;
    if(Array.isArray(items)&&items.length){weatherCache.hourlyItems=items;weatherCache.hourlyFetched=Date.now();weatherCache.hourlyNext=Date.now()+1800000;}
  }).catch(()=>{}).finally(()=>{weatherCache.hourlyLoading=false;});
}
const weatherFreshItems=weatherCache.fetched&&weatherNow-weatherCache.fetched<=21600000?weatherCache.items:[];
const weatherForecast=weatherFreshItems.find(item=>weatherDateKey(item.datetime)===weatherTargetKey && item.condition);
const weatherTomorrowKey=new Date(Date.UTC(Number(weatherToday.year),Number(weatherToday.month)-1,Number(weatherToday.day)+1)).toISOString().slice(0,10);
const weatherTomorrowForecast=weatherFreshItems.find(item=>weatherDateKey(item.datetime)===weatherTomorrowKey);
const forecastCelsius=value=>{
  if(value===null||value===undefined||value===''||!Number.isFinite(Number(value)))return null;
  const n=Number(value);
  return weatherEntity?.attributes?.temperature_unit==='°F'?(n-32)*5/9:n;
};
const weatherTomorrowHigh=forecastCelsius(weatherTomorrowForecast?.temperature);
const weatherTomorrowLow=forecastCelsius(weatherTomorrowForecast?.templow);
const weatherCondition=weatherForecast?.condition||weatherEntity?.state||'unknown';
const weatherLabel=weatherForecast?(weatherTomorrow?'Morgen':'Vandaag'):(weatherEntity?'Actueel':'Geen weerdata');
// Display the strongest predicted hourly rain on the selected day (mm/hour).
// If only a daily total is available, use separate thresholds for mm/day.
const precipitationMm=value=>{
  if(value===null||value===undefined||value===''||!Number.isFinite(Number(value))||Number(value)<0)return null;
  return Number(value)*(['in','inch','inches'].includes(String(weatherEntity?.attributes?.precipitation_unit||'mm').toLowerCase())?25.4:1);
};
const weatherHourlyItems=weatherCache.hourlyFetched&&weatherNow-weatherCache.hourlyFetched<=21600000?(weatherCache.hourlyItems||[]):[];
const weatherRainHours=weatherHourlyItems.filter(item=>weatherDateKey(item.datetime)===weatherTargetKey && (weatherTomorrow||new Date(item.datetime).getTime()>=weatherNow-3600000) && !['snowy','snowy-rainy','hail'].includes(item.condition)).map(item=>precipitationMm(item.precipitation)).filter(v=>v!==null);
const weatherMaxHour=weatherRainHours.length?Math.max(...weatherRainHours):null;
const weatherRainTotal=precipitationMm(weatherForecast?.precipitation);
const rainLevelFor=(amount,thresholds)=>amount===null?null:amount<=0?0:1+thresholds.filter(limit=>amount>=limit).length;
const weatherRainLevel=weatherMaxHour!==null&&(weatherMaxHour>0||weatherRainTotal===null||weatherRainTotal===0)
  ?rainLevelFor(weatherMaxHour,[.25,.75,2,5])
  :rainLevelFor(weatherRainTotal,[.5,2,5,12]);
const weatherIcon=(condition,x,y,rainLevel=null)=>{
  const c=String(condition||'unknown').toLowerCase();
  const defs=`<defs>
    <linearGradient id="wpCloud44" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#f8fcff"/><stop offset=".35" stop-color="#d5e8f4"/><stop offset=".73" stop-color="#8ba9bf"/><stop offset="1" stop-color="#456480"/></linearGradient>
    <radialGradient id="wpSun44" cx="32%" cy="25%" r="80%"><stop stop-color="#fff5bb"/><stop offset=".38" stop-color="#ffe17b"/><stop offset=".74" stop-color="#f5a823"/><stop offset="1" stop-color="#c46c13"/></radialGradient>
    <linearGradient id="wpRay44" x2="0" y2="1"><stop stop-color="#fff2a1"/><stop offset="1" stop-color="#f7ad36"/></linearGradient>
    <linearGradient id="wpMoon44" x1="0%" y1="0%" x2="90%" y2="100%"><stop stop-color="#f2faff"/><stop offset=".45" stop-color="#d0e4f6"/><stop offset="1" stop-color="#6486a5"/></linearGradient>
    <linearGradient id="wpRain44" x1="0%" y1="0%" x2="85%" y2="100%"><stop stop-color="#c3f5ff"/><stop offset=".35" stop-color="#63c7ff"/><stop offset="1" stop-color="#1477c6"/></linearGradient>
    <radialGradient id="wpHail44" cx="29%" cy="22%" r="80%"><stop stop-color="#fff"/><stop offset=".45" stop-color="#cee8fa"/><stop offset="1" stop-color="#668ea8"/></radialGradient>
  </defs>`;
  const cloudShape='M8 26C3 26 1 23 1 18C1 13 5 10 10 11C11 4 18 2 23 7C28 4 34 8 34 14C41 15 42 25 34 26Z';
  const cloud=`<path d="${cloudShape}" transform="translate(0 2.2)" fill="#061525" opacity=".8"/><path d="${cloudShape}" fill="url(#wpCloud44)" stroke="#aac7df" stroke-width=".6"/><path d="M5 17Q6 11 11 13Q13 5 19 6Q22 6 24 9Q29 7 32 12" fill="none" stroke="#fff" stroke-opacity=".70" stroke-width="1.25" stroke-linecap="round"/>`;
  const level=rainLevel===null?(c==='pouring'?5:3):Math.max(0,Math.min(5,rainLevel));
  const dropSizes=[0,.57,.72,.90,1.07,1.23], dropScale=dropSizes[level];
  const rain=Array.from({length:level},(_,i)=>{
    const cx=level===1?20:5+i*30/(level-1), cy=29+(i%2)*.9;
    return `<g transform="translate(${cx} ${cy}) scale(${dropScale})"><path d="M0 0Q-3.5 5 -2.7 7.3Q0 11 2.7 7.3Q3.5 5 0 0Z" transform="translate(.6 .8)" fill="#06253b" opacity=".8"/><path d="M0 0Q-3.5 5 -2.7 7.3Q0 11 2.7 7.3Q3.5 5 0 0Z" fill="url(#wpRain44)" stroke="#a8e8ff" stroke-width=".35"/><path d="M-.7 2.8Q-2.1 5 -1.6 6" fill="none" stroke="#e0f7ff" stroke-width=".65" stroke-linecap="round" opacity=".82"/></g>`;
  }).join('');
  const snow=[8,20,32].map(cx=>`<g transform="translate(${cx} 34)" stroke-linecap="round" fill="none"><path d="M0 -4.5V4.5M-4 -2.2L4 2.2M-4 2.2L4 -2.2" stroke="#38617d" stroke-width="2.6" transform="translate(0 .8)"/><path d="M0 -4.5V4.5M-4 -2.2L4 2.2M-4 2.2L4 -2.2" stroke="#dff6ff" stroke-width="1.5"/></g>`).join('');
  const hail=[8,20,32].map(cx=>`<circle cx="${cx}" cy="35" r="3" fill="#061525" opacity=".7"/><circle cx="${cx}" cy="34" r="3" fill="url(#wpHail44)" stroke="#c7e9ff" stroke-width=".4"/>`).join('');
  let body='';
  if(c==='sunny'){
    const rays=Array.from({length:8},(_,i)=>`<path d="M20 2V7" transform="rotate(${i*45} 20 20)" stroke="url(#wpRay44)" stroke-width="2.2" stroke-linecap="round"/>`).join('');
    body=`<g filter="url(#pipeGlow)" opacity=".42">${rays}<circle cx="20" cy="20" r="11" fill="#ffb138"/></g>${rays}<circle cx="20" cy="21" r="11" fill="#a56315" opacity=".8"/><circle cx="20" cy="20" r="10.8" fill="url(#wpSun44)" stroke="#ffda75" stroke-width=".5"/><path d="M12 17Q15 11 21 11" fill="none" stroke="#fff4b7" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`;
  }else if(c==='clear-night'){
    const shape='M27 3C11 1 3 12 7 26C11 37 31 37 35 23C21 28 12 15 27 3Z';
    body=`<path d="${shape}" transform="translate(1 1.6)" fill="#29435d"/><path d="${shape}" fill="url(#wpMoon44)" stroke="#d2eaff" stroke-width=".65"/><path d="M10 15Q13 6 22 5" fill="none" stroke="#fff" stroke-width="1.1" opacity=".75"/><path d="M32 2V10M28 6H36" stroke="#e6f4ff" stroke-width="1.4" stroke-linecap="round"/>`;
  }else if(c==='hail'){body=cloud+hail;}
  else if(c==='snowy'||c==='snowy-rainy'){body=cloud+snow;}
  else if(['rainy','pouring','lightning-rainy','lightning'].includes(c)){body=cloud+rain;}
  else if(rainLevel>0&&['cloudy','partlycloudy','fog','windy','windy-variant'].includes(c)){body=cloud+rain;}
  else if(['cloudy','partlycloudy','fog','windy','windy-variant','exceptional'].includes(c)){body=`<g transform="translate(0 5)">${cloud}</g>`;}
  else{body='<path d="M16 12Q16 6 22 6Q29 6 29 12Q29 16 22 19V23" stroke="#7995aa" fill="none" stroke-width="2"/><circle cx="22" cy="29" r="1.2" fill="#7995aa"/>';}
  return `<g transform="translate(${x} ${y}) scale(1.05)">${defs}${body}</g>`;
};

const outside=num('sensor.daikin_altherma_4_buitentemperatuur')??forecastCelsius(weatherEntity?.attributes?.temperature);
const header=`<defs>
  <linearGradient id="headerBackground" x2="0" y2="1"><stop stop-color="#08131c"/><stop offset="1" stop-color="#0b1c29"/></linearGradient>
  <linearGradient id="headerStatus" x2="0" y2="1"><stop stop-color="${accent}" stop-opacity=".36"/><stop offset=".5" stop-color="#112c29" stop-opacity=".96"/><stop offset="1" stop-color="${accent}" stop-opacity=".23"/></linearGradient>
  <linearGradient id="headerHouse" x2="0" y2="1"><stop stop-color="#8cedff"/><stop offset="1" stop-color="#189ce3"/></linearGradient>
  <linearGradient id="headerEdge"><stop stop-color="#1b5979" stop-opacity=".18"/><stop offset=".5" stop-color="#2aaef4" stop-opacity=".8"/><stop offset="1" stop-color="#1b5979" stop-opacity=".18"/></linearGradient>
</defs>
<rect width="1672" height="82" fill="url(#headerBackground)"/>
<path d="M0 81H1672" stroke="url(#headerEdge)" stroke-width="2"/>
<g transform="translate(49 13)" fill="url(#headerHouse)">
  <path d="M-19 24L12 0L42 24V52Q42 55 38 55H-15Q-19 55-19 52Z" filter="url(#pipeGlow)" opacity=".65"/>
  <path d="M-19 24L12 0L42 24V52Q42 55 38 55H-15Q-19 55-19 52Z"/>
  <g stroke="#154d74" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M12 49V18M12 39L-1 29V25M12 45L25 33V28"/><circle cx="12" cy="17" r="2.7" fill="#154d74"/><circle cx="-1" cy="24" r="2.4" fill="#154d74"/><circle cx="25" cy="27" r="2.4" fill="#154d74"/></g>
</g>
<path d="M130 14V68M1110 14V68M1400 14V68" stroke="#628094" stroke-width="1.3" opacity=".8"/>
${t(157,57,'ENERGIECENTRALE',42,'#eaf5ff',700,'start')}
<rect x="743" y="20" width="337" height="43" rx="22" fill="url(#headerStatus)" stroke="${accent}" stroke-opacity=".72"/>
<circle cx="768" cy="41.5" r="8" fill="${accent}" filter="url(#pipeGlow)" opacity=".8"/><circle cx="768" cy="41.5" r="6" fill="${accent}"/>
${t(927,48,headerStatusText,headerStatusText.length>27?16:19,'#e7f8f2',500)}
${t(1128,26,'Buiten nu',14,'#c9e0f0',500,'start')}
${t(1128,56,fmt(outside,1)+' °C',27,'#f1f7ff',600,'start')}
<path d="M1233 16V67" stroke="#466479" opacity=".65"/>
${weatherIcon(weatherCondition,1243,12,weatherRainLevel)}
${t(1264,71,weatherLabel==='Geen weerdata'?'Geen data':weatherLabel,10,'#9cc5dd',500)}
${t(1296,24,'Morgen max.',13,'#c9e0f0',500,'start')}
${t(1296,50,fmt(weatherTomorrowHigh,1)+' °C',23,'#ffd7a1',600,'start')}
${weatherTomorrowLow!==null?t(1296,69,'Min. '+fmt(weatherTomorrowLow,1)+' °C',11,'#bcd3e6',500,'start'):''}
${historyHit(1114,5,119,72,'sensor.daikin_altherma_4_buitentemperatuur','Buitentemperatuur')}
${historyHit(1235,5,163,72,weatherId,'Weersverwachting')}
${t(1537,64,digitalClock,64,'#ffd69b',700)}`;


const bg="./asset_8d54a2ca8118e917.webp";
// Fixed artwork is materialized by patchMarkup only once per layout.
// Every later tick contains tiny, stable placeholders, not the artwork.
const fixedLayers=this.__energyStaticLayers??=new Map();
const fixed=(id,build)=>{
 if(!fixedLayers.has(id))fixedLayers.set(id,build());
 return `<g id="ec-fixed-${id}" data-ec-static="${id}"></g>`;
};
const slot=(id,markup)=>`<g id="ec-slot-${id}" data-ec-slot="">${markup}</g>`;

const compressorRaw=states['binary_sensor.daikin_altherma_4_compressor']?.state;
const pumpRunning=states['binary_sensor.daikin_altherma_4_circulatiepomp']?.state==='on';
const defrostActive=states['binary_sensor.daikin_altherma_4_ontdooien_actief_discrete_input']?.state==='on';
const thermalPower=power(cfg.warmtepomp.thermisch_vermogen);
const fanRunning=!defrostActive&&(compressorRaw==='on'||((compressorRaw===undefined||['unknown','unavailable'].includes(compressorRaw))&&pumpRunning&&wpTotal!==null&&thermalPower!==null&&wpTotal>0&&thermalPower>0));
const fanPeriod=3200-2550*Math.min(1,Math.max(0,(wpTotal??0)/1000)/3);
const fanPhase=(Date.now()%fanPeriod)/fanPeriod;
const chargerOn=states['switch.abl_emh1_abl_laadpaal_ingeschakeld']?.state==='on';
// The original artwork has a lit LED. Cover only that small region when disabled.
// The feathered fill blends into the existing grey charger housing.
const chargerLamp=chargerOn?'':`<defs>
 <linearGradient id="ecLedOff" x1="0" x2=".95" y1="0" y2=".4"><stop stop-color="#bdb6b2"/><stop offset=".5" stop-color="#b8b2ae"/><stop offset="1" stop-color="#b3afad"/></linearGradient>
 <filter id="ecLedFeather" x="-.3" y="-.3" width="1.6" height="1.6"><feGaussianBlur stdDeviation="2.1"/></filter>
 </defs><rect x="637" y="459" width="25" height="35" rx="8" fill="url(#ecLedOff)" filter="url(#ecLedFeather)"/><rect x="647.5" y="465" width="2.8" height="23" rx="1.4" fill="#797f7c" opacity=".8"/>`;

const fanOverlay=fanRunning?`<defs>
  <clipPath id="ecFanAperture"><path clip-rule="evenodd" d="M269 456.5 A64 67.5 0 1 1 269 591.5 A64 67.5 0 1 1 269 456.5 Z M269 512 A12 12 0 1 0 269 536 A12 12 0 1 0 269 512 Z"/></clipPath>
  <radialGradient id="ecFanInterior"><stop stop-color="#0c0e10"/><stop offset=".68" stop-color="#050709"/><stop offset=".91" stop-color="#17191b"/><stop offset="1" stop-color="#040506"/></radialGradient>
  <linearGradient id="ecFanMouldedBlade" x1="0%" y1="0%" x2="95%" y2="65%"><stop stop-color="#090b0d"/><stop offset=".25" stop-color="#1c1e20"/><stop offset=".50" stop-color="#494b4e"/><stop offset=".71" stop-color="#303235"/><stop offset=".94" stop-color="#101214"/><stop offset="1" stop-color="#090b0d"/></linearGradient>
  <linearGradient id="ecFanBladeTwist" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#080b0f" stop-opacity=".25"/><stop offset=".3" stop-color="#56595b" stop-opacity=".14"/><stop offset=".63" stop-color="#040506" stop-opacity=".1"/><stop offset="1" stop-color="#05080b" stop-opacity=".6"/></linearGradient>
  <radialGradient id="ecFanHousingShade"><stop stop-color="#000" stop-opacity=".15"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset=".83" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
  <g id="ecFanBlade3D">
    <path d="M-10 -12 C-17 -31 -29 -55 -27 -74 Q-7 -82 14 -75 Q30 -65 26 -49 C21 -29 17 -18 9 -10 Q0 -13 -10 -12Z" fill="#040506" transform="translate(1 1.3)"/>
    <path d="M-10 -12 C-17 -31 -29 -55 -27 -74 Q-7 -82 14 -75 Q30 -65 26 -49 C21 -29 17 -18 9 -10 Q0 -13 -10 -12Z" fill="url(#ecFanMouldedBlade)" stroke="#1b1d1f" stroke-width=".55"/>
    <path d="M-10 -12 C-17 -31 -29 -55 -27 -74 Q-7 -82 14 -75 Q30 -65 26 -49 C21 -29 17 -18 9 -10 Q0 -13 -10 -12Z" fill="url(#ecFanBladeTwist)"/>
    <path d="M-26 -73 Q-9 -81 13 -74 Q26 -67 26 -53" fill="none" stroke="#55595b" stroke-width=".55" opacity=".38"/>
    <path d="M-7 -15 Q-11 -39 -16 -68" fill="none" stroke="#6a6d70" stroke-width="1.1" opacity=".18"/>
    <path d="M25 -50 Q20 -29 9 -11" fill="none" stroke="#0a0c0e" stroke-width="1.1" opacity=".7"/>
  </g>
  </defs><g clip-path="url(#ecFanAperture)">
  <g transform="translate(269 524) scale(.776 .818)">
  <circle r="82.5" fill="url(#ecFanInterior)"/>
  <circle r="79.5" fill="none" stroke="#3b4042" stroke-width="1" opacity=".55"/>
  <g transform="rotate(${(fanPhase*360).toFixed(2)})"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${fanPeriod/1000}s" repeatCount="indefinite"/>
  ${[0,72,144,216,288].map(a=>`<use href="#ecFanBlade3D" xlink:href="#ecFanBlade3D" transform="rotate(${a})"/>`).join('')}
  </g></g><circle r="82" fill="url(#ecFanHousingShade)"/>
  <g fill="none" stroke="#101316" stroke-width=".62" opacity=".63">${Array.from({length:27},(_,i)=>`<circle r="${16+i*2.52}"/>`).join('')}</g>
  <g fill="none" stroke="#777b7e" stroke-width=".33" opacity=".39">${Array.from({length:27},(_,i)=>`<circle r="${16.45+i*2.52}"/>`).join('')}</g>
  <g fill="none" stroke="#202428" stroke-width="1.2" opacity=".82">${Array.from({length:12},(_,i)=>`<path d="M0 -15V-83" transform="rotate(${i*30})"/>`).join('')}</g>
  <g fill="none" stroke="#777c80" stroke-width=".35" opacity=".45">${Array.from({length:12},(_,i)=>`<path d="M.6 -15V-83" transform="rotate(${i*30})"/>`).join('')}</g>
  <circle r="81.5" fill="none" stroke="#111416" stroke-width="2.1"/>
  </g></g>`:'';


const solarRelocation=()=>`<defs>
 <linearGradient id="ecSolarPatchFeather" gradientUnits="userSpaceOnUse" x1="277" x2="348" y1="0" y2="0"><stop stop-color="white" stop-opacity="0"/><stop offset=".23" stop-color="white"/><stop offset=".77" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
 <mask id="ecSolarOldUpper" maskUnits="userSpaceOnUse" x="277" y="282" width="71" height="77"><rect x="277" y="282" width="71" height="77" fill="url(#ecSolarPatchFeather)"/></mask>
 <clipPath id="ecSolarOldTopPipe"><path d="M289 349H335V375H289Z"/></clipPath>
 <clipPath id="ecSolarNewFitting"><path d="M410 305H433V317H429V343H435V352L442 357V365H446V380H396V365H401V357L408 352V343H413V317H410Z"/></clipPath>
 </defs>
 <g mask="url(#ecSolarOldUpper)"><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork" transform="translate(52 0)"/></g>
 <g clip-path="url(#ecSolarOldTopPipe)"><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork" transform="translate(-60 0)"/></g>
 <g clip-path="url(#ecSolarNewFitting)"><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork" transform="translate(-875 0)"/></g>`;


const compactAcBase=()=>`<defs>
 <linearGradient id="ecAcLeftBlend" gradientUnits="userSpaceOnUse" x1="684" x2="841" y1="0" y2="0"><stop stop-color="white" stop-opacity="0"/><stop offset=".08" stop-color="white"/><stop offset="1" stop-color="white"/></linearGradient>
 <linearGradient id="ecAcRightBlend" gradientUnits="userSpaceOnUse" x1="825" x2="984" y1="0" y2="0"><stop stop-color="white"/><stop offset=".93" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
 <mask id="ecAcLeftMask" maskUnits="userSpaceOnUse" x="684" y="346" width="157" height="51"><rect x="684" y="346" width="157" height="51" fill="url(#ecAcLeftBlend)"/></mask>
 <mask id="ecAcRightMask" maskUnits="userSpaceOnUse" x="825" y="346" width="159" height="51"><rect x="825" y="346" width="159" height="51" fill="url(#ecAcRightBlend)"/></mask>
 <linearGradient id="ecAcGlass" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#285064"/><stop offset=".16" stop-color="#132c3d"/><stop offset=".54" stop-color="#0b1c28"/><stop offset=".88" stop-color="#0c2532"/><stop offset="1" stop-color="#173d4c"/></linearGradient>
 <linearGradient id="ecAcRim" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f0ddc4"/><stop offset=".24" stop-color="#78909a"/><stop offset=".66" stop-color="#3b535d"/><stop offset="1" stop-color="#cf9565"/></linearGradient>
 </defs><g mask="url(#ecAcLeftMask)"><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork" transform="translate(220 0)"/></g>
 <g mask="url(#ecAcRightMask)"><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork" transform="translate(-225 0)"/></g>`;
const compactAcPlate=()=>`<rect x="752" y="351.5" width="156" height="35" rx="14" fill="#06131c" stroke="#172531" stroke-width="3"/><rect x="753" y="352.5" width="154" height="33" rx="13" fill="url(#ecAcGlass)" stroke="url(#ecAcRim)" stroke-width="2"/>${luminousIcon('bolt',761,359,'#ffb75a',18)}${t(785,374,'AC VERDEELNET',14.3,white,700,'start')}`;


// Dashboard only reads the real lamps. It does not switch them or alter their automations.
const livingLightOn=states[cfg.verlichting.woonkamer]?.state==='on';
const outdoorLightOn=states[cfg.verlichting.buiten_voordeur]?.state==='on';
const bathroomLightOn=states[cfg.verlichting.badkamer]?.state==='on';
// These paths describe the original window glass and frames, in local house coordinates.
const windowShapes=`<path d="M148 87L172 86L171 130L147 132Z M185 86L210 84L210 130L185 130Z M122 163L242 161L242 242L122 243Z M342 170L402 177L402 237L342 237Z"/>`;
const dormerShape=`<path d="M345 107L380 113L380 146L345 141Z"/>`;
const houseLights=(livingLightOn&&outdoorLightOn&&bathroomLightOn)?'':`<g transform="translate(560 70)" pointer-events="none">
 <defs>
 <clipPath id="ecWindows">${windowShapes}</clipPath><clipPath id="ecDormer">${dormerShape}</clipPath>
 <filter id="ecIndoorShade" filterUnits="userSpaceOnUse" x="0" y="0" width="550" height="275" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".11 .06 .02 0 .022  .06 .13 .03 0 .032  .035 .09 .16 0 .044  0 0 0 1 0"/></filter>
 <filter id="ecOutdoorShade" filterUnits="userSpaceOnUse" x="0" y="0" width="550" height="275" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".29 .06 .025 0 .008  .07 .31 .045 0 .014  .04 .13 .32 0 .02  0 0 0 1 0"/></filter>
 <radialGradient id="ecExteriorFeather"><stop offset="0" stop-color="white"/><stop offset=".31" stop-color="white"/><stop offset=".65" stop-color="white" stop-opacity=".85"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
 <mask id="ecExteriorGlow" maskUnits="userSpaceOnUse" x="0" y="0" width="550" height="275">
 <ellipse cx="106" cy="188" rx="33" ry="48" fill="url(#ecExteriorFeather)"/><ellipse cx="253" cy="187" rx="30" ry="48" fill="url(#ecExteriorFeather)"/><ellipse cx="338" cy="191" rx="25" ry="42" fill="url(#ecExteriorFeather)"/>
 <ellipse cx="44" cy="230" rx="51" ry="28" fill="url(#ecExteriorFeather)"/><ellipse cx="308" cy="227" rx="44" ry="32" fill="url(#ecExteriorFeather)"/><ellipse cx="471" cy="227" rx="46" ry="33" fill="url(#ecExteriorFeather)"/>
 <ellipse cx="46" cy="261" rx="45" ry="15" fill="url(#ecExteriorFeather)"/><ellipse cx="309" cy="259" rx="38" ry="17" fill="url(#ecExteriorFeather)"/><ellipse cx="473" cy="262" rx="41" ry="16" fill="url(#ecExteriorFeather)"/>
 <g fill="black">${windowShapes}${dormerShape}</g></mask>
 </defs>
 ${!outdoorLightOn?`<g mask="url(#ecExteriorGlow)"><g filter="url(#ecOutdoorShade)"><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork" transform="translate(-560 -70)"/></g></g>`:''}
 ${!livingLightOn?`<g clip-path="url(#ecWindows)"><g filter="url(#ecIndoorShade)"><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork" transform="translate(-560 -70)"/></g></g>`:''}
 ${!bathroomLightOn?`<g clip-path="url(#ecDormer)"><g filter="url(#ecIndoorShade)"><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork" transform="translate(-560 -70)"/></g></g>`:''}
 </g>`;


const fittingDefs=()=>`<defs>
 <clipPath id="ecWpTeeClip"><path d="M60 2H86V34L90 40H106V49H114V91H106V95H60Z"/></clipPath>
 <g id="ecWpTeeAsset" clip-path="url(#ecWpTeeClip)"><image href="./asset_550743642f8c5ce3.png" x="0" y="0" width="114" height="111"/></g>
 <image id="ecWpElbowAsset" href="./asset_ad6694dc53a799ef.png" x="0" y="0" width="120" height="125"/>
 </defs>`;

const busTee=(x,up)=>`<g transform="translate(${x} 369) scale(1 ${up?1:-1})">
 <g transform="translate(-30 -34.5) scale(.5)"><use href="#ecWpTeeAsset" xlink:href="#ecWpTeeAsset"/></g>
 <g transform="scale(-1 1)"><g transform="translate(-30 -34.5) scale(.5)"><use href="#ecWpTeeAsset" xlink:href="#ecWpTeeAsset"/></g></g>
 </g>`;
// Restore the plain bus behind each symmetrical fitting: no asymmetrical older socket remains.
const teeCenters=[302,421,650,830,1006,1247,1328,1483];
const teeUnderlay=()=>teeCenters.map(x=>{
 const id='ecTeeUnder'+x;
 return `<defs><clipPath id="${id}"><rect x="${x-29}" y="352" width="58" height="33"/></clipPath></defs><g clip-path="url(#${id})"><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork" transform="translate(${x-540} 0)"/></g>`;
}).join('');
const busElbow=(x,mirror)=>`<g transform="translate(${x} 369) scale(${mirror?-1:1} 1)"><g transform="translate(-15.42 -15.42) scale(.617)"><use href="#ecWpElbowAsset" xlink:href="#ecWpElbowAsset"/></g></g>`;
const ecFittings=()=>fittingDefs()+[302,650,1006,1247,1483].map(x=>busTee(x,false)).join('')+[421,830,1328].map(x=>busTee(x,true)).join('')+busElbow(69,false)+busElbow(1602,true);


const gridRelocation=()=>`<defs>
 <linearGradient id="ecGridOldFeather" gradientUnits="userSpaceOnUse" x1="1274" y1="0" x2="1318" y2="0"><stop stop-color="white" stop-opacity="0"/><stop offset=".18" stop-color="white"/><stop offset=".82" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
 <mask id="ecGridOldMask" maskUnits="userSpaceOnUse" x="1274" y="301" width="44" height="55"><rect x="1274" y="301" width="44" height="55" fill="url(#ecGridOldFeather)"/></mask>
 <clipPath id="ecGridOldPipe"><rect x="1270" y="348" width="53" height="37"/></clipPath>
 <clipPath id="ecGridStem"><path d="M1311 301H1345V318H1336V345H1340V351H1316V345H1320V318H1311Z"/></clipPath>
 </defs>
 <g mask="url(#ecGridOldMask)"><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork" transform="translate(-41 0)"/></g>
 <g clip-path="url(#ecGridOldPipe)"><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork" transform="translate(-100 0)"/></g>
 <g clip-path="url(#ecGridStem)"><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork" transform="translate(32 0)"/></g>`;

const body=()=>`
<g id="ec-landscape-body" transform="translate(0 20)">
 ${fixed('landscape-background',()=>`<defs><image id="ecMobileArtwork" href="${bg}" xlink:href="${bg}" x="0" y="0" width="1672" height="941" preserveAspectRatio="none"/></defs><use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork"/>${solarRelocation()}${gridRelocation()}`)}
 ${slot('landscape-house-lights',houseLights)}
 ${fixed('landscape-pipe-underlay',()=>compactAcBase()+teeUnderlay())}
 ${slot('landscape-fan',fanOverlay)}${slot('landscape-charger-lamp',chargerLamp)}
 ${slot('landscape-flow',busLines+lines)}
 ${fixed('landscape-fittings',ecFittings)}
 ${fixed('landscape-ac-plate',compactAcPlate)}
 ${pvStatusIcon(216,111,33)}${t(267,124,'ZONNEPANELEN',19,white,700,'start')}${t(267,157,kw2(pv),27,orange,700,'start')}${hit(197,94,236,80,'entity',resolve(cfg.zonnepanelen.totaal)||resolve(cfg.zonnepanelen.fasen[0]))}
 ${luminousIcon('house',871,102,white,37)}${t(923,118,'WONING',20,white,700,'start')}${t(923,152,(estimated&&load!==null?'≈ ':'')+kw2(load),27,orange,700,'start')}${hit(854,89,208,80,'nav','technische-details')}
  ${luminousIcon('grid',1374,105,cyan,36)}${t(1428,115,'OPENBAAR NET',18,white,700,'start')}
 ${t(1428,140,kw2(grid===null?null:Math.abs(grid)),24,cyan,700,'start')}${t(1594,140,grid===null?'onbekend':grid>limit?'afname':grid< -limit?'terug':'balans',14,cyan,600,'end')}${t(1428,162,'Vandaag: '+kwh2(importDay),15,'#c6e7fa',600,'start')}${hit(1361,94,246,79,'entity',grid!==null&&grid<0?cfg.p1.teruglevering:cfg.p1.afname)}
 ${luminousIcon('heat',208,663,orange,31)}${t(256,677,'WARMTEPOMP',18,white,700,'start')}${t(256,707,kw2(wpTotal),26,wpTotal!==null&&wpTotal>limit?green:'#b4c3cd',700,'start')}${hit(193,650,226,73,'entity',cfg.warmtepomp.vermogen)}
 ${luminousIcon('car',566,663,'#d4f1ff',31)}${t(611,677,'LAADPAAL',18,white,700,'start')}${t(611,707,kw2(evPower),26,evPower!==null&&evPower>limit?green:'#b4c3cd',700,'start')}${hit(552,650,198,73,'nav','laadpaal')}
 ${bat.map(batteryBar).join('')}${bat.map(batteryPlate).join('')}
 ${phases}
 ${kpi(612,256,'Opwek vandaag',kwh2(pvDays),green,'leaf')}
 ${bat.map(batteryKpi).join('')}
 ${luminousIcon('battery',418,887,'#c7e9fd',26)}${t(459,906,'Accubediening',20,white,500,'start')}${hit(388,876,296,49,'nav','accubediening')}
 ${luminousIcon('car',727,887,'#c7e9fd',26)}${t(767,906,'Laadpaal',20,white,500,'start')}${hit(697,876,279,49,'nav','laadpaal')}
 ${luminousIcon('gear',1018,887,'#c7e9fd',26)}${t(1060,906,'Technische details',20,white,500,'start')}${hit(989,876,296,49,'nav','technische-details')}
 ${hitSvg(false)}
</g>`;
// Use the iframe viewport INCLUDING any scrollbar only to choose the layout.
// The SVG size itself is CSS-driven, so a scrollbar cannot trigger a new pixel
// width or a width/height feedback loop on each live update.
const viewportWidth=typeof window!=='undefined'&&Number.isFinite(window.innerWidth)?window.innerWidth:1672;
const viewportHeight=typeof window!=='undefined'&&Number.isFinite(window.innerHeight)?window.innerHeight:941;
const portrait=viewportWidth<800&&(viewportHeight>viewportWidth||viewportWidth<560);
const svgDefs=()=>` <defs><filter id="pipeGlow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <filter id="ecFlowGlow" x="-75%" y="-75%" width="250%" height="250%"><feGaussianBlur stdDeviation="2.2"/></filter>
 <filter id="ecIconGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.2"/></filter>
 <filter id="ecBatteryGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1" result="a"/><feMerge><feMergeNode in="a"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;


const renderMobile=()=>{
const mHit=(x,y,w,h,kind,value)=>value?`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#ffffff" fill-opacity=".001" data-energy-kind="${kind}" data-energy-value="${esc(value)}" style="cursor:pointer;pointer-events:all;touch-action:manipulation" role="button" aria-label="${esc(value)}"/>`:'';
const mTile=(x,y,w,h,tint='#3b8cba')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="url(#ecMobileGlass)" stroke="#426981" stroke-width="1"/><path d="M${x+11} ${y+h-5}Q${x+w*.48} ${y+h+1} ${x+w-11} ${y+h-6}" stroke="${tint}" stroke-width="1.5" opacity=".8" fill="none" filter="url(#ecIconGlow)"/>`;
const crop=(x,y,w,h,view,overlay='')=>{
 const [vx,vy,vw,vh]=view.split(' ').map(Number),scale=Math.min(w/vw,h/vh),dx=x+(w-vw*scale)/2,dy=y+(h-vh*scale)/2,id='ecCrop'+x+'_'+y;
 return slot(id,`${fixed(id+'-clip',()=>`<defs><clipPath id="${id}" clipPathUnits="userSpaceOnUse"><rect x="${dx}" y="${dy}" width="${vw*scale}" height="${vh*scale}" rx="5"/></clipPath></defs>`)}<g clip-path="url(#${id})"><g transform="translate(${dx-vx*scale} ${dy-vy*scale}) scale(${scale})">${fixed(id+'-artwork',()=>`<use href="#ecMobileArtwork" xlink:href="#ecMobileArtwork"/>`)}${slot(id+'-overlay',overlay)}</g></g>`);
};
const mobileWeather=weatherIcon(weatherCondition,316,52,weatherRainLevel);
const mSources=[
 {x:12,label:'Zonnepanelen',p:pv,val:kw2(pv),c:orange,view:'95 180 410 142',kind:'entity',id:resolve(cfg.zonnepanelen.totaal)||resolve(cfg.zonnepanelen.fasen[0])},
 {x:165,label:'Woning',p:load===null||estimated?null:-load,val:(estimated&&load!==null?'≈ ':'')+kw2(load),c:green,view:'574 78 500 251',kind:'nav',id:'technische-details'},
 {x:318,label:'Openbaar net',p:grid,val:kw2(grid===null?null:Math.abs(grid)),c:cyan,view:'1207 83 178 234',kind:'entity',id:grid!==null&&grid<0?cfg.p1.teruglevering:cfg.p1.afname}
];
const mSource=mSources.map(o=>slot('portrait-source-'+o.x,`${mTile(o.x,114,150,154,o.c)}${crop(o.x+5,120,140,96,o.view,o.label==='Zonnepanelen'?fixed('portrait-solar-relocation',solarRelocation):o.label==='Woning'?houseLights:o.label==='Openbaar net'?fixed('portrait-grid-relocation',gridRelocation):'')}${o.label==='Zonnepanelen'?pvStatusIcon(o.x+9,216,17):''}${t(o.x+(o.label==='Zonnepanelen'?82:75),o.label==='Openbaar net'?223:232,o.label,14,'#eaf4fb',650)}${t(o.x+75,o.label==='Openbaar net'?244:254,o.val,19,o.c,700)}${o.label==='Openbaar net'?t(o.x+75,262,'Vandaag: '+kwh2(importDay),12,'#c6e7fa',600):''}${mHit(o.x,114,150,154,o.kind,o.id)}`)).join('');
const mFlow=(x,y,y2,p,c,reverse)=>branchFlow(`M${x} ${y}V${y2}`,Math.abs(y-y2),p,c,reverse);
const mBus=`<path d="M87 268V292H393V268M240 268V292M125 292V320M355 292V320" fill="none" stroke="#483529" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M87 268V292H393V268M240 268V292M125 292V320M355 292V320" fill="none" stroke="#aa7752" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${mSources.map(o=>mFlow(o.x+75,271,286,o.p,green,o.p!==null&&o.p<0)).join('')}${mFlow(125,302,317,wpTotal,green,false)}${mFlow(355,302,317,evPower,green,false)}<rect x="188" y="282" width="104" height="20" rx="10" fill="#0b2333" stroke="#7392a3"/>${t(240,295.5,'AC VERDEELNET',10,white,650)}`;
const mEquipment=[
 {x:12,label:'Warmtepomp',p:wpTotal,view:'161 435 290 210',kind:'entity',id:cfg.warmtepomp.vermogen},
 {x:246,label:'Laadpaal',p:evPower,view:'587 431 130 210',kind:'nav',id:'laadpaal'}
].map(o=>slot('portrait-equipment-'+o.x,`${mTile(o.x,320,222,188,green)}${crop(o.x+7,325,208,129,o.view,o.label==='Warmtepomp'?fanOverlay:chargerLamp)}${t(o.x+111,472,o.label,17,white,650)}${t(o.x+111,497,kw2(o.p),23,o.p!==null&&o.p>limit?green:'#bbc9d3',700)}${mHit(o.x,320,222,188,o.kind,o.id)}`)).join('');
const mBatteries=bat.map((b,i)=>{
 const x=[12,165,318][i],bx=[926,1160,1393][i],name=String(b.naam),c=b.soc===null?'#9babb4':b.soc<15?'#ff7466':green;
 return slot('portrait-battery-'+i,`${mTile(x,524,150,195,b.color)}${crop(x+14,530,122,116,`${bx} 430 171 216`,batteryBar(b,i))}${t(x+75,663,name.length>20?name.slice(0,19)+'…':name,Math.min(15,Math.max(11,230/name.length)),white,650)}${t(x+75,687,b.soc===null?'— %':fmt(b.soc,0)+'%',24,c,700)}${t(x+75,706,kw2(b.p===null?null:Math.abs(b.p))+' · '+b.mode,11,b.color,550)}${mHit(x,524,150,195,'nav','accubediening')}`);
}).join('');
const mPhases=cfg.p1.fasen.map((f,i)=>{
 const x=[12,165,318][i],a=power(f.afname),e=power(f.teruglevering),net=a===null||e===null?null:a-e;
 return `${mTile(x,733,150,84,cyan)}${icon('bolt',x+11,744,cyan,20)}${t(x+37,758,'L'+(i+1),16,white,700,'start')}${t(x+75,780,fmt(reading(f.spanning,'V'),1)+' V',19,white,600)}${t(x+75,803,kw2(net),19,orange,700)}${mHit(x,733,150,84,'nav','technische-details')}`;
}).join('');

const mKpis=`${mTile(12,830,456,82,green)}${icon('leaf',26,845,green,28)}${t(64,858,'Opwek vandaag',17,white,550,'start')}${t(240,890,kwh2(pvDays),27,green,700)}${mHit(12,830,456,82,'nav','technische-details')}
${bat.map((b,i)=>{
 const y=922+i*106, col=[cyan,orange,green][i];
 return `${mTile(12,y,456,98,col)}${icon('battery',26,y+10,col,21)}${t(56,y+26,names(b),Math.max(12,Math.min(18,640/names(b).length)),white,650,'start')}
 ${batteryExtra(b).map(([label,value,color],j)=>{
  const x=24+j*111;return `${t(x,y+47,label,12,'#c7dce9',500,'start')}${t(x,y+72,value,17,color,700,'start')}`;
 }).join('')}${mHit(12,y,456,98,'nav','technische-details')}`;
}).join('')}`;
const mNav=[['Accubediening','accubediening','battery'],['Laadpaal','laadpaal','car'],['Technische details','technische-details','gear']].map(([l,path,kind],i)=>{const y=1240+i*52;return `${mTile(12,y,456,46,cyan)}${icon(kind,28,y+11,'#bde7ff',23)}${t(240,y+30,l,19,white,600)}${mHit(12,y,456,46,'nav',path)}`;}).join('');
return `<g id="ec-portrait-body" data-ec-slot="">${fixed('portrait-background',()=>`<defs><image id="ecMobileArtwork" href="${bg}" xlink:href="${bg}" width="1672" height="941"/><linearGradient id="ecMobileGlass" x2="0" y2="1"><stop stop-color="#17354b"/><stop offset=".48" stop-color="#091a29"/><stop offset="1" stop-color="#103245"/></linearGradient></defs>
<rect width="480" height="1400" fill="#06131f"/>
<rect width="480" height="103" rx="9" fill="#0b202f" stroke="#33596d"/>`)}
<g id="ec-slot-portrait-header" data-ec-slot="">
${luminousIcon('house',12,13,cyan,23)}${t(42,33,'ENERGIECENTRALE',23,white,700,'start')}${t(468,34,digitalClock,29,'#ffd69b',700,'end')}
<rect x="12" y="49" width="220" height="34" rx="17" fill="#10362d" stroke="${accent}"/><circle cx="27" cy="66" r="4" fill="${accent}"/>${t(125,71,headerStatusText,14,'#def7e9',550)}
${t(246,57,'Buiten',11,'#c9e0f0',500,'start')}${t(246,80,fmt(outside,1)+' °C',19,white,700,'start')}${mobileWeather}${t(365,57,'Morgen max.',11,'#c9e0f0',500,'start')}${t(365,80,fmt(weatherTomorrowHigh,1)+' °C',18,'#ffd7a1',700,'start')}
</g>${slot('portrait-sources',mSource)}${slot('portrait-bus',mBus)}${slot('portrait-equipment',mEquipment)}${slot('portrait-batteries',mBatteries)}${slot('portrait-phases',mPhases)}${slot('portrait-kpis',mKpis)}${slot('portrait-nav',mNav)}</g>`;
};
const screen=portrait?renderMobile():body()+slot('landscape-header',header)+slot('landscape-header-hits',hitSvg(true));
const viewBox=portrait?'0 0 480 1400':'0 0 1672 961';
// Fixed intrinsic dimensions define the aspect ratio; CSS fits the artwork
// inside its containing block without recalculating it from live state.
const intrinsicWidth=portrait?480:1672,intrinsicHeight=portrait?1400:961;
return `<div class="ec3d-responsive" style="width:100%;touch-action:pan-x pan-y pinch-zoom"><svg class="ec-screen" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${viewBox}" width="${intrinsicWidth}" height="${intrinsicHeight}" style="display:block;width:100%;height:auto;max-width:100%;min-width:0;font-family:Arial,sans-serif;background:#06131f">${fixed('shared-svg-definitions',svgDefs)}${screen}</svg></div>`;


}

export function battery(states,hass,summaryOnly=false){
const variables={"rustgrens_w": 20, "accus": [{"naam": "Accu 1", "naam_sensor": "sensor.energie_balans_fase_1_accunaam", "ac_stroom": "sensor.energie_balans_fase_1_ac_current", "handmatig_laden": "number.energie_balans_fase_1_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_1_manual_discharge_power", "register_laden": "number.energie_balans_fase_1_set_charge_power", "register_ontladen": "number.energie_balans_fase_1_set_discharge_power", "meter": "sensor.energie_balans_fase_1_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_1_battery_soc", "temperatuur": "sensor.energie_balans_fase_1_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_1_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_1_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_1_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_1_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_1_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_1_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_1_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_1_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_1_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_1_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_1_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_1_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_1_inverter_state", "rendement": "sensor.energie_balans_fase_1_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_1_battery_power", "ac_vermogen": "sensor.energie_balans_fase_1_ac_power"}, {"naam": "Accu 2", "naam_sensor": "sensor.energie_balans_fase_2_accunaam", "ac_stroom": "sensor.energie_balans_fase_2_ac_current", "handmatig_laden": "number.energie_balans_fase_2_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_2_manual_discharge_power", "register_laden": "number.energie_balans_fase_2_set_charge_power", "register_ontladen": "number.energie_balans_fase_2_set_discharge_power", "meter": "sensor.energie_balans_fase_2_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_2_battery_soc", "temperatuur": "sensor.energie_balans_fase_2_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_2_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_2_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_2_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_2_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_2_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_2_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_2_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_2_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_2_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_2_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_2_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_2_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_2_inverter_state", "rendement": "sensor.energie_balans_fase_2_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_2_battery_power", "ac_vermogen": "sensor.energie_balans_fase_2_ac_power"}, {"naam": "Accu 3", "naam_sensor": "sensor.energie_balans_fase_3_accunaam", "ac_stroom": "sensor.energie_balans_fase_3_ac_current", "handmatig_laden": "number.energie_balans_fase_3_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_3_manual_discharge_power", "register_laden": "number.energie_balans_fase_3_set_charge_power", "register_ontladen": "number.energie_balans_fase_3_set_discharge_power", "meter": "sensor.energie_balans_fase_3_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_3_battery_soc", "temperatuur": "sensor.energie_balans_fase_3_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_3_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_3_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_3_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_3_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_3_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_3_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_3_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_3_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_3_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_3_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_3_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_3_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_3_inverter_state", "rendement": "sensor.energie_balans_fase_3_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_3_battery_power", "ac_vermogen": "sensor.energie_balans_fase_3_ac_power"}], "p1": {"afname": "sensor.esp32_p1_meter_actueel_afgenomen_vermogen", "teruglevering": "sensor.esp32_p1_meter_actueel_teruggeleverd_vermogen", "tarief": "sensor.esp32_p1_meter_actief_tarief", "fasen": [{"afname": "sensor.esp32_p1_meter_afname_l1", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l1", "spanning": "sensor.esp32_p1_meter_spanning_l1", "stroom": "sensor.esp32_p1_meter_stroom_l1"}, {"afname": "sensor.esp32_p1_meter_afname_l2", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l2", "spanning": "sensor.esp32_p1_meter_spanning_l2", "stroom": "sensor.esp32_p1_meter_stroom_l2"}, {"afname": "sensor.esp32_p1_meter_afname_l3", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l3", "spanning": "sensor.esp32_p1_meter_spanning_l3", "stroom": "sensor.esp32_p1_meter_stroom_l3"}], "afname_vandaag": null, "teruglevering_vandaag": null}, "zonnepanelen": {"teken_opwek": 1, "fasen": ["sensor.elektrameter_zonnepanelen_actief_vermogen_l1", "sensor.elektrameter_zonnepanelen_actief_vermogen_l2", "sensor.elektrameter_zonnepanelen_actief_vermogen_l3"], "opwek_vandaag": "sensor.energiecentrale_pv_opwek_dag", "spanningen": ["sensor.elektrameter_zonnepanelen_spanning_l1", "sensor.elektrameter_zonnepanelen_spanning_l2", "sensor.elektrameter_zonnepanelen_spanning_l3"], "stromen": ["sensor.elektrameter_zonnepanelen_stroom_l1", "sensor.elektrameter_zonnepanelen_stroom_l2", "sensor.elektrameter_zonnepanelen_stroom_l3"], "totaal": "sensor.elektrameter_zonnepanelen_actief_vermogen", "afgenomen_totaal": "sensor.elektrameter_zonnepanelen_afgenomen_energie", "teruggeleverd_totaal": "sensor.elektrameter_zonnepanelen_teruggeleverde_energie"}, "warmtepomp": {"vermogen": "sensor.daikin_altherma_4_opgenomen_vermogen", "thermisch_vermogen": "sensor.daikin_altherma_4_thermisch_vermogen_warmtepomp", "cop": null, "modus": "sensor.daikin_altherma_4_actuele_bedrijfsstatus", "aanvoer": null, "retour": null, "buiten": null, "bron": null}, "boiler": {"vermogen": null, "temperatuur_boven": "sensor.warmtepomp_regeling_pt1000_1", "temperatuur_midden": "sensor.daikin_altherma_4_boilertemperatuur", "temperatuur_onder": null, "setpoint": null, "modus": "sensor.daikin_altherma_4_actuele_bedrijfsstatus", "bron": null}, "nominaal_aansluiting_a": null};

const cfg = JSON.parse(JSON.stringify(variables));
// Discover P1 phase sensors only when the name, phase and unit match uniquely.
const p1find=(phase,kind)=>{const unit=kind==='spanning'?['v']:kind==='stroom'?['a']:['w','kw'];const words={spanning:/spanning|voltage/,stroom:/stroom|current/,afname:/afgenomen|afname|import|consumption/,teruglevering:/teruggeleverd|teruglevering|export|production/};const matches=Object.keys(states).filter(id=>id.startsWith('sensor.esp32_p1_meter_')&&new RegExp('(?:^|_)l'+phase+'(?:_|$)').test(id)&&words[kind].test(id)&&unit.includes(String(states[id].attributes.unit_of_measurement||'').toLowerCase()));return matches.length===1?matches[0]:null;};
cfg.p1.fasen.forEach((f,i)=>{for(const kind of ['afname','teruglevering','spanning','stroom']) if(!f[kind])f[kind]=p1find(i+1,kind);});
const resolve = id => { if(!id)return null; const valid=k=>states[k]&&!['unknown','unavailable',''].includes(String(states[k].state)); if(valid(id))return id; const prefixes=['elektrameter_zonnepanelen','thuisaccu_1','thuisaccu_2','thuisaccu_3']; const prefix=prefixes.find(p=>id.startsWith('sensor.'+p+'_')); if(!prefix)return states[id]?id:null; const base='sensor.'+prefix+'_'; const field=id.slice(base.length); const candidates=[id,base+'elektrameter_'+field,base+prefix+'_'+field]; const keys=Object.keys(states).filter(k=>valid(k)&&candidates.some(c=>k===c||(k.startsWith(c+'_')&&/^\d+$/.test(k.slice(c.length+1))))); return keys.length===1?keys[0]:states[id]?id:null; };
const st = id => {const k=resolve(id);return k?states[k]:undefined;};
const num = id => { const s = st(id); if (!s || String(s.state).trim() === '' || !Number.isFinite(Number(s.state))) return null; return Number(s.state); };
const power = id => { const n = num(id); if(n === null) return null; const u = String(st(id).attributes.unit_of_measurement || '').toLowerCase(); return u === 'kw' ? n*1000 : u === 'w' ? n : null; };
const fmt = (n,d=0) => n === null ? '—' : n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
const kw = n => n === null ? '— kW' : fmt(n/1000,3)+' kW';
const watts = n => n === null ? '— W' : fmt(Math.abs(n))+' W';
const total = a => a.every(x=>x!==null) ? a.reduce((x,y)=>x+y,0) : null;
const mul = (a,b) => a===null?null:a*b;
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const limit = Number(cfg.rustgrens_w);
const pick = (explicit, anchor, type) => {
  if(explicit) return explicit;
  const match=anchor.match(/^(.*)_ac_stroom(_\d+)?$/); if(!match) return null;
  const [_,prefix,suffix=''] = match;
  const names = type==='soc' ? ['battery_soc','battery_state_of_charge','soc','batterij_soc','accu_soc','batterij_laadstatus','batterij_laadniveau','laadniveau','laadstatus','state_of_charge','batterij_lading','accu_laadniveau','batterij_percentage','accu_percentage','batterij_capaciteit','batterij_laadpercentage','accu_laadpercentage'] : ['battery_temperature','battery_temp','batterij_temperatuur','accu_temperatuur','temperatuur_batterij'];
  const valid = id => { const s=st(id); if(!s) return false; const unit=s.attributes.unit_of_measurement; return type==='soc'?unit==='%': ['°C','°F'].includes(unit); };
  for(const name of names){const id=prefix+'_'+name+suffix; if(valid(id)) return id;}
  const re=type==='soc'? /(?:\bsoc\b|state.of.charge|laadniveau|laadpercentage|laadstatus|charge.level|battery.level|batterij.lading)/i : /(?:battery|batterij|accu).*(?:temp|temperatuur)|(?:temp|temperatuur).*(?:battery|batterij|accu)/i;
  const candidates=Object.keys(states).filter(id=>id.startsWith(prefix+'_') && (suffix?id.endsWith(suffix):!/_\d+$/.test(id)) && valid(id)).filter(id=>{const s=st(id);const name=id.slice(prefix.length+1, suffix?-suffix.length:undefined).replace(/_/g,' ');return re.test(name+' '+(s.attributes.friendly_name||'')) && !/(?:min|max|minimum|maximum|target|doel|reserve|limit|grens|drempel|alarm|warning)/i.test(name);});
  return candidates.length===1 ? candidates[0] : null;
};
const bat=cfg.accus.map((b,i)=>{
  const configuredName=st(b.naam_sensor)?.state;
  const naam=configuredName && !['unknown','unavailable'].includes(configuredName) ? configuredName : b.naam;
  const socid=pick(b.soc,b.ac_stroom,'soc'), tempid=b.temperatuur;
  let soc=num(socid); if(soc!==null&&(soc<0||soc>100))soc=null;
  const p=mul(power(b.meter),b.teken_laden); const ac=num(b.meter_stroom) ?? num(b.ac_stroom); const t=num(tempid);
  const forced=st('select.energie_balans_fase_'+(i+1)+'_force_mode')?.state;
  const autoReady=st('binary_sensor.energie_balans_fase_'+(i+1)+'_auto')?.state==='on' && ((forced==='discharge' && num(b.register_ontladen)===0)||(forced==='charge' && num(b.register_laden)===0));
  const mode=p===null?'Onbekend':p>limit?'Laden':p< -limit?'Ontladen':autoReady?'Auto gereed':'Stand-by';
  const color=p===null?'#8293a8':p>limit?'#36dfb0':p< -limit?'#ffb65e':'#8fa6c3';
  const cap=num(b.capaciteit_sensor) ?? b.capaciteit_kwh; const energy=num(b.opgeslagen) ?? (soc===null?null:soc*cap/100); return {...b,naam,fase:st(b.naam_sensor)?.attributes?.p1_fase||null,capaciteit_kwh:cap,i,soc,socid,t,tempid,p,ac,mode,color,energy};
}).sort((a,b)=>a.naam.replace(/ · (?:L[123]|Fase onbekend)$/,'').localeCompare(b.naam.replace(/ · (?:L[123]|Fase onbekend)$/,''),'nl',{numeric:true,sensitivity:'base'})||a.i-b.i);
const pvph=cfg.zonnepanelen.fasen.map((id,i)=>{const mapped="sensor.energie_balans_zonnepanelen_l"+(i+1)+"_vermogen";return mul(power(states[mapped]?mapped:id),cfg.zonnepanelen.teken_opwek);});
const pv=mul(power(cfg.zonnepanelen.totaal),cfg.zonnepanelen.teken_opwek) ?? total(pvph); const gridIn=power(cfg.p1.afname), gridOut=power(cfg.p1.teruglevering);
const grid=gridIn===null||gridOut===null?null:gridIn-gridOut;
const bp=total(bat.map(b=>b.p));
const ch=total(bat.map(b=>b.p===null?null:Math.max(0,b.p)));
const dis=total(bat.map(b=>b.p===null?null:Math.max(0,-b.p)));
const wpTotal=power(cfg.warmtepomp.vermogen);
const modeRaw=String(st(cfg.warmtepomp.modus)?.state||'').toLowerCase().replace(/_/g,' ');
const isWW=/tapwater|sanitair|domestic hot water|\bdhw\b|warm water|\bsww\b|\bww\b|boiler/.test(modeRaw);
const isCV=/ruimteverwarming|space heating|\bcv\b|verwarmen|heating|koelen|cooling/.test(modeRaw)&&!isWW;
const dedicatedBoiler=power(cfg.boiler.vermogen);
const shared= !cfg.boiler.vermogen;
const hpPower=shared&&isWW&&wpTotal!==null?0:wpTotal;
const boilerPower=shared?(wpTotal===null?null:isWW?wpTotal:isCV||Math.abs(wpTotal)<=limit?0:null):dedicatedBoiler;
const stored=total(bat.map(b=>b.energy)); const capacity=bat.reduce((a,b)=>a+b.capaciteit_kwh,0);
const soc=stored===null?null:stored/capacity*100;
const partialBP=bat.reduce((sum,b)=>sum+(b.p??0),0);
const estimated=bp===null;
const siteLoad=pv===null||grid===null?null:pv+grid-partialBP;
const knownHeatLoads=wpTotal===null?null:shared?wpTotal:dedicatedBoiler===null?null:wpTotal+dedicatedBoiler;
const evph=[1,2,3].map(n=>{
  const status=[1,2,3].map(i=>states['sensor.energie_balans_fase_'+i+'_status']?.attributes).find(a=>a?.p1_fase==='L'+n);
  const w=power(status?.laadpaalmeter_fase);
  return w===null||w<0?null:w;
}); const evTotal=power(states['sensor.energie_balans_softwareversie']?.attributes?.laadpaalmeter); const evPower=evTotal!==null&&evTotal>=0?evTotal:total(evph);
if(summaryOnly){
 const phases=cfg.p1.fasen.map(f=>{
  const a=power(f.afname),e=power(f.teruglevering);
  return {a,e,net:a===null||e===null?null:a-e,v:num(f.spanning),amp:num(f.stroom)};
 });
 return {phases,bat,pv,grid,pvph,evph,siteLoad,stored,estimated,limit,num};
}
const home=siteLoad===null||knownHeatLoads===null||evPower===null?null:siteLoad-knownHeatLoads-evPower;
const homeValid=home!==null&&home>=-limit; const load=homeValid?Math.max(0,home):null;
const homeLabel=estimated?'Schatting · ontbrekende accumetingen inbegrepen':'Exclusief verwarming, accu’s en laadpaal';
const homeKW=(estimated&&load!==null?'≈ ':'')+kw(load);
const hpMode=wpTotal===null?'Onbekend':isWW?'Tapwaterbedrijf':isCV?'CV / ruimtebedrijf':wpTotal>limit?'Actief · modus onbekend':'Stand-by';
const boilerMode=shared?(isWW?'Via warmtepomp · tapwater':isCV?'Geen tapwaterbedrijf':'Modus onbekend'):boilerPower===null?'Onbekend':boilerPower>limit?'Verwarmen':'Stand-by';
const heatTotal=knownHeatLoads;
const warnings=[];
if(pv===null)warnings.push('PV-totaal ontbreekt: controleer L1, L2 en L3.');
if(pv!==null&&pv< -limit)warnings.push('PV meet netto afname; controleer de meetrichting bij productie overdag.');
if(grid===null)warnings.push('P1: actueel afname- en/of terugleververmogen ontbreekt.');
if(bp===null)warnings.push('Een of meer accumeters ontbreken. Overige woning bevat dan ook het onbekende netto accuvermogen; dit is geen exacte woningmeting.');
if(wpTotal===null)warnings.push('Daikin elektrisch vermogen ontbreekt of is niet beschikbaar.');
if(shared&&wpTotal!==null&&!isWW&&!isCV&&Math.abs(wpTotal)>limit)warnings.push('WP-verbruik is bekend, maar CV/tapwatermodus niet herkend; geen aparte boilertoerekening.');
if(bat.some(b=>b.soc===null))warnings.push('SOC ontbreekt bij '+bat.filter(b=>b.soc===null).map(b=>b.naam).join(', ')+'. Vul zo nodig de SOC-entiteit in.');
if(home!==null&&!homeValid)warnings.push('Energiebalans is negatief: controleer meetrichtingen of de warmtepomp/boiler-sensoren.');
const svg=(body,view='0 0 160 110')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" ${view==='0 0 500 112'?'preserveAspectRatio="none"':''} aria-hidden="true">${body}</svg>`;
const skyArt=pv===null?'':pv<=0?`<path d="M132 8a19 19 0 1 0 6 30 18 18 0 0 1-6-30Z" fill="#dde7f4" stroke="#f7fbff" stroke-width="1"/>`:pv>700?`<circle cx="121" cy="24" r="26" fill="url(#sunhalo)"/><circle cx="121" cy="24" r="11" fill="#ffd775"/><g stroke="#ffd775" stroke-width="2" stroke-linecap="round"><path d="M121 5v5m0 28v5m-19-19h5m28 0h5m-32-13 4 4m19 19 4 4m0-27-4 4m-19 19-4 4"/></g>`:`<g fill="#d5e0ea" stroke="#f4f8fc" stroke-width="1.2"><path d="M91 28a9 9 0 0 1 8-9 13 13 0 0 1 25-2 10 10 0 1 1 5 19H99a8 8 0 0 1-8-8Z"/></g>`;
const windowColor=states['light.woonkamer_woonkamer']?.state==='on'?'#ffd887':'#455c75';
const solarArt=svg(`<defs><linearGradient id="pvface" x2="1" y2="1"><stop stop-color="#3687bc"/><stop offset="1" stop-color="#102c58"/></linearGradient><radialGradient id="sunhalo"><stop stop-color="#ffd775" stop-opacity=".6"/><stop offset="1" stop-color="#ffd775" stop-opacity="0"/></radialGradient></defs><ellipse cx="79" cy="97" rx="68" ry="8" fill="#000" opacity=".28"/>${skyArt}<path d="M54 72v20l-16 7h66l-14-7V60" fill="#485b71" stroke="#8497af"/><path d="M14 69 44 31 144 47 114 87 14 75Z" fill="#536d8c"/><path d="M14 69 44 31 144 47 114 81Z" fill="url(#pvface)" stroke="#a8d7f0" stroke-width="1.5"/><g fill="none" stroke="#8ac4e7" stroke-width=".8" opacity=".8"><path d="M24 56 124 72M34 44 134 59M39 73 69 35M64 76 94 39M89 79 119 43"/></g><path d="M114 81 144 47v6l-30 34z" fill="#20354f"/>`);
const houseArt=svg(`<defs><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#e1e9ed"/><stop offset="1" stop-color="#8b9db2"/></linearGradient><linearGradient id="roof" x2="1" y2="1"><stop stop-color="#607d9f"/><stop offset="1" stop-color="#253c55"/></linearGradient></defs><ellipse cx="82" cy="98" rx="65" ry="8" fill="#000" opacity=".3"/><path d="M23 51 84 67v29L23 80Z" fill="url(#wall)"/><path d="M84 67 136 40v40L84 96Z" fill="#667e97"/><path d="M17 51 48 15 104 33 84 70Z" fill="url(#roof)" stroke="#829cb6"/><path d="M48 15 104 10 143 39 84 70 104 33Z" fill="#30475f" stroke="#829cb6"/><path d="M35 59 51 63v14l-16-4Z" fill="${windowColor}"/><path d="M59 66 73 70v23l-14-4Z" fill="#455c75"/><path d="M95 66 109 59v16l-14 7Zm20-10 13-7v16l-13 7Z" fill="${windowColor}"/>`);
const gridArt=svg(`<ellipse cx="80" cy="99" rx="54" ry="7" fill="#000" opacity=".3"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M58 97 73 18 82 8 95 18 111 97M70 32h28M65 51h38M61 73h46M73 18l25 14-33 19 42 22-49 24m37-79L70 32l33 19-42 22 50 24" stroke="#566e8c" stroke-width="4"/><path d="M48 28h69l-19 9H69Zm-8 22h85l-22 10H65Z" stroke="#a5bad1" stroke-width="3"/><path d="M48 28v9m69-9v9M40 50v9m85-9v9" stroke="#f2c579" stroke-width="2"/><path d="M55 97 70 18 79 8M58 73h46M62 51h39" stroke="#c2d3e2" stroke-width="1.5"/></g>`);

const heatpumpArt=svg(`<defs><linearGradient id="hpbody" x2="1" y2="1"><stop stop-color="#cfd9e3"/><stop offset="1" stop-color="#71879b"/></linearGradient><linearGradient id="hpface" x2="1" y2="1"><stop stop-color="#11283a"/><stop offset="1" stop-color="#203d55"/></linearGradient></defs><ellipse cx="80" cy="100" rx="58" ry="8" fill="#000" opacity=".3"/><rect x="28" y="18" width="104" height="76" rx="10" fill="url(#hpbody)" stroke="#c8d4df"/><rect x="38" y="28" width="84" height="56" rx="8" fill="url(#hpface)" stroke="#6f8ca5"/><circle cx="66" cy="56" r="17" fill="none" stroke="#8fb2ca" stroke-width="3"/><path d="M66 39v34M49 56h34M54 44l24 24M78 44 54 68" stroke="#8fb2ca" stroke-width="1.8" opacity=".65"/><rect x="98" y="40" width="13" height="8" rx="2" fill="#59e1c0"/><rect x="98" y="54" width="16" height="8" rx="2" fill="#f3cf75"/><rect x="98" y="68" width="10" height="8" rx="2" fill="#71bdfb"/><path d="M44 94h72" stroke="#3f566d" stroke-width="4"/><path d="M44 16h72" stroke="#f9fcff" stroke-opacity=".5"/>`);
const boilerArt=svg(`<defs><linearGradient id="bbody" x2="1" y2="1"><stop stop-color="#dbe4ea"/><stop offset="1" stop-color="#7e95a9"/></linearGradient><linearGradient id="bglow" x2="0" y2="1"><stop stop-color="#ffcf73" stop-opacity=".8"/><stop offset="1" stop-color="#ff8a5f" stop-opacity=".15"/></linearGradient></defs><ellipse cx="80" cy="101" rx="52" ry="8" fill="#000" opacity=".3"/><rect x="44" y="12" width="72" height="84" rx="26" fill="url(#bbody)" stroke="#d4dee6"/><rect x="54" y="25" width="52" height="50" rx="18" fill="#102131" stroke="#6f879d"/><rect x="54" y="53" width="52" height="22" rx="0" fill="url(#bglow)"/><circle cx="80" cy="83" r="5" fill="#59e1c0"/><path d="M40 32h8m-8 18h8m-8 18h8M112 32h8m-8 18h8m-8 18h8" stroke="#8199ac" stroke-width="3" stroke-linecap="round"/>`);
const batteryArt=b=>{const i=b.i, known=b.soc!==null, f=known?b.soc:0, c=b.color, fill=f<15?'#ff8b79':'#39e5bc';
const cells=Array.from({length:10},(_,k)=>{let y=118-k*8.6;let fraction=known?Math.min(1,Math.max(0,f/10-k)):0;return `<g><path d="M43 ${y}l12 -5h63l-12 5z" fill="${fraction>0?fill:'#3c5166'}" opacity=".55"/><rect x="43" y="${y}" width="63" height="8" rx="1.7" fill="#182c40" stroke="#526a80" stroke-width=".45"/>${fraction>0?`<rect x="43" y="${y}" width="${63*fraction}" height="8" rx="1.7" fill="url(#cell${i})"/>`:''}<path d="M106 ${y}l12 -5v8l-12 5z" fill="${fraction>0?fill:'#24394e'}" opacity=".52"/></g>`}).join('');
return svg(`<defs><linearGradient id="metal${i}" x2="1" y2="1"><stop stop-color="#f3f6f7"/><stop offset=".3" stop-color="#b9c9d6"/><stop offset="1" stop-color="#64778b"/></linearGradient><linearGradient id="side${i}" x2="1" y2="1"><stop stop-color="#7e95aa"/><stop offset="1" stop-color="#263e54"/></linearGradient><linearGradient id="cell${i}" x2="0" y2="1"><stop stop-color="${fill}"/><stop offset="1" stop-color="${fill}" stop-opacity=".32"/></linearGradient><linearGradient id="glass${i}" x2="1" y2="1"><stop stop-color="#b4e8ff" stop-opacity=".16"/><stop offset=".5" stop-color="#b4e8ff" stop-opacity="0"/></linearGradient></defs><ellipse cx="98" cy="155" rx="80" ry="10" fill="#000" opacity=".55"/><path d="M18 146l29 -13h115l-27 21H32z" fill="#243a4b" stroke="#53718a"/><path d="M18 146v6l14 9h103l27-7v-8l-27 8H32z" fill="#0a1724"/><path d="M29 30l28-17h92l14 12v105l-29 17H41l-12-9z" fill="url(#side${i})" stroke="#a1b5c3"/><path d="M29 30l28-17h92l14 12-29 16H41z" fill="#d9e3eb"/><rect x="29" y="30" width="106" height="117" rx="9" fill="url(#metal${i})" stroke="#d5e1e9"/><rect x="36" y="37" width="92" height="94" rx="5" fill="#0b1c2b" stroke="#7990a3"/>${cells}<rect x="36" y="37" width="92" height="94" rx="5" fill="url(#glass${i})"/>${known?'':`<text x="82" y="86" text-anchor="middle" font-size="9" fill="#c6d9e7">SOC ONBEKEND</text>`}<text x="42" y="141" font-size="5.5" font-weight="bold" letter-spacing="1" fill="#31485a">MARSTEK / VENUS</text><circle cx="122" cy="139" r="3" fill="${c}"/><path d="M145 48l10-6m-10 12 10-6m-10 12 10-6m-10 67 10-6m-10 12 10-6" stroke="#182b3c" stroke-width="2"/><path d="M49 22h66l8 5H42z" fill="#9cabb7"/>`,'0 0 180 170');};
const colorGrid=grid===null?'#8293a8':grid>limit?'#ffb65e':grid< -limit?'#67bfff':'#8293a8';
// Positive branch value injects energy into the bus. Negative draws from it.
const branches=[{x:50,y:120,p:hpPower===null?null:-hpPower,c:'#71bdfb'},{x:100,y:0,p:pv,c:'#f3cf75'},{x:150,y:120,p:boilerPower===null?null:-boilerPower,c:'#ffb65e'},{x:300,y:0,p:load===null?null:-load,c:'#d5e6f4',estimate:estimated},{x:250,y:120,p:evPower===null?null:-evPower,c:'#8bd9ed'},...bat.map((b,i)=>({x:350+i*100,y:120,p:b.p===null?null:-b.p,c:b.color})),{x:500,y:0,p:grid,c:colorGrid}];
const track=(x1,y1,x2,y2,p,c,estimate=false)=>{const active=p!==null&&Math.abs(p)>limit;const a=p<0?[x2,y2,x1,y1]:[x1,y1,x2,y2];const d=`M${a[0]} ${a[1]}L${a[2]} ${a[3]}`;return `<path d="${d}" stroke="#273b50" stroke-width="8" fill="none"/><path d="${d}" stroke="${p===null?'#526579':active?c:'#67839c'}" stroke-width="1.5" fill="none" ${p===null||estimate?'stroke-dasharray="3 4"':''}/>${active?`<path class="moving" d="${d}" stroke="${c}" stroke-width="3" stroke-dasharray="5 13" stroke-linecap="round" fill="none" opacity="${estimate?.65:1}"/><path d="M-5 -4 L1 0 L-5 4" transform="translate(${(a[0]+a[2])/2} ${(a[1]+a[3])/2}) rotate(${Math.atan2(a[3]-a[1],a[2]-a[0])*180/Math.PI})" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`:''}`;};
const nodes=[...new Set(branches.map(b=>b.x))].sort((a,b)=>a-b);
// Horizontal current is the signed cumulative injection from the left.
// Do not infer bus flows when any branch is unmeasured.
const busKnown=branches.every(b=>b.p!==null&&!b.estimate);
const horizontal=nodes.slice(0,-1).map((x,i)=>track(x,60,nodes[i+1],60,busKnown?branches.filter(b=>b.x<=x).reduce((a,b)=>a+b.p,0):null,'#8bd9ed')).join('');
const flow=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">${horizontal}${branches.map(b=>track(b.x,b.y,b.x,60,b.p,b.c,b.estimate)).join('')}${nodes.map(x=>`<circle cx="${x}" cy="60" r="2" fill="#7894ab"/>`).join('')}</svg>`;
const tariff=st(cfg.p1.tarief); const tariffText=tariff&&!['unknown','unavailable'].includes(tariff.state)?esc(tariff.state):'—';

const pct=n=>n===null?'—':fmt(n,1)+'%';
const kwh=n=>n===null?'— kWh':fmt(n,2)+' kWh';
const reading=(id,unit)=>{let n=num(id);if(n===null)return null;let u=String(st(id).attributes.unit_of_measurement||'');if(unit==='kWh'&&u==='Wh')return n/1000;return u.toLowerCase()===unit.toLowerCase()?n:null;};
const day=(id)=>reading(id,'kWh');
const fresh=id=>{let s=st(id);if(!s||!s.last_updated)return '—';let n=(Date.now()-Date.parse(s.last_updated))/1000;if(!Number.isFinite(n))return '—';return n<60?Math.max(0,Math.floor(n))+' s geleden':Math.floor(n/60)+' min geleden';};
const duration=h=>{if(h===null||!Number.isFinite(h)||h<0)return '—';let m=Math.round(h*60);return Math.floor(m/60)+' u '+String(m%60).padStart(2,'0')+' min';};
const row=(l,v)=>`<div class="meterrow"><span>${l}</span><b>${v}</b></div>`;
const measure=(id,unit,d=1)=>fmt(reading(id,unit),d)+' '+unit;
const available=bat.filter(b=>b.p!==null).length;
const charging=bat.filter(b=>b.p!==null&&b.p>limit).length;
const discharging=bat.filter(b=>b.p!==null&&b.p< -limit).length;
const idle=bat.filter(b=>b.p!==null&&Math.abs(b.p)<=limit).length;
const free=stored===null?null:capacity-stored;
const rating=bat.reduce((a,b)=>a+b.max_vermogen_w,0);
const mixed=charging>0&&discharging>0;
const netMode=grid===null?'Netmeting ontbreekt':grid>limit?'Net levert energie':grid< -limit?'Teruglevering actief':'Net vrijwel in balans';
const systemMode=bp===null?'Meetdata onvolledig':mixed?'Gemengd bedrijf':charging?'Accu’s laden':discharging?'Accu’s ontladen':'Accu’s in rust';
const pvPositive=pv===null?null:Math.max(0,pv); const pvIdle=pv===null?null:Math.max(0,-pv);
const flowValid=pvPositive!==null&&load!==null&&ch!==null&&dis!==null&&gridIn!==null&&gridOut!==null;
const sourceTotal=flowValid?pvPositive+dis+gridIn:null;
const sinkTotal=flowValid?load+ch+gridOut+pvIdle+knownHeatLoads+evPower:null;
const share=(n,t)=>n===null||t===null||t<=limit?null:100*n/t;
const section=(n,name,sub)=>`<div class="sectionhead"><span><em>${n}</em> ${name}</span><small>${sub}</small></div>`;
const metric=(label,v,desc,c)=>`<div class="metric" style="--accent:${c}"><div class="eyebrow">${label}</div><div class="mvalue">${v}</div><div class="detail">${desc}</div></div>`;
const solarPhaseRows=()=>`<div class="grid-phase-readout">${[1,2,3].map((n)=>{ const id='sensor.energie_balans_zonnepanelen_l'+n+'_vermogen'; const p=power(id); const w=p===null?null:Math.max(0,p*cfg.zonnepanelen.teken_opwek); return `<div class="grid-phase-row"><b>L${n}</b><span style="color:#f6d372">${w===null?'—':fmt(w,0)+' W'}</span><small>${w===null?'Onbekend':'Teruglevering'}</small></div>`; }).join('')}</div>`;
const evArt=svg(`<defs><linearGradient id="evbody" x2="1" y2="1"><stop stop-color="#d8e6ee"/><stop offset="1" stop-color="#7391a8"/></linearGradient></defs><ellipse cx="80" cy="99" rx="50" ry="7" fill="#000" opacity=".25"/><rect x="62" y="58" width="13" height="38" rx="3" fill="#526f86"/><rect x="44" y="12" width="51" height="64" rx="9" fill="url(#evbody)" stroke="#d7e8f4"/><rect x="51" y="20" width="37" height="24" rx="5" fill="#16374b"/><path d="M66 23l-7 11h9l-3 8 12-13h-9l3-6z" fill="#8bd9ed"/><circle cx="69" cy="57" r="5" fill="${evPower!==null&&evPower>5?'#41dfb4':'#7893a8'}"/><path d="M95 43c35 0 34 44 14 48-13 3-19-8-11-18" fill="none" stroke="#718a9f" stroke-width="5" stroke-linecap="round"/><rect x="93" y="62" width="10" height="16" rx="3" fill="#c7dce9" transform="rotate(30 98 70)"/>`); const gridPhaseRows=()=>{
  const signed=n=>n===null?'—':(n>0?'+':n<0?'−':'')+fmt(Math.abs(n),0);
  const render=(n,color,sign=false)=>`<span style="color:${color}">${n===null?'—':sign?signed(n):fmt(n,0)}</span>`;
  const netcol=n=>n===null?'#a0afbf':n<0?'#62dfb5':n>0?'#ffb65e':'#c3d6e5';
  const batcol=n=>n===null?'#a0afbf':n>0?'#62dfb5':n<0?'#ffb65e':'#c3d6e5';
  const rows=cfg.p1.fasen.map((f,i)=>{
    const a=power(f.afname),e=power(f.teruglevering),n=a===null||e===null?null:a-e;
    const solar=pvph[i]??null;
    const matches=bat.filter(b=>b.fase==='L'+(i+1));
    const battery=matches.length===1?matches[0].p:null;
    const raw=n===null||solar===null||battery===null?null:n+solar-battery;
    const usage=raw===null||raw< -limit?null:Math.max(0,raw);
    return [n,solar,battery,usage];
  });
  const sumcol=i=>rows.length===3&&rows.every(r=>r[i]!==null)?rows.reduce((sum,r)=>sum+r[i],0):null;
  const line=(name,r,extra='')=>`<div class="phase-balance-row ${extra}"><b>${name}</b>${render(r[0],netcol(r[0]),true)}${render(r[1],'#f6d372',true)}${render(r[2],batcol(r[2]),true)}${render(r[3],'#d5e6f4')}</div>`;
  return `<div class="grid-phase-readout phase-balance"><div class="phase-balance-row phase-balance-head"><b>W</b><span>Net</span><span>PV</span><span>Accu</span><span>Verbruik</span></div>${rows.map((r,i)=>line('L'+(i+1),r)).join('')}${line('Totaal',[0,1,2,3].map(sumcol),'phase-balance-total')}<small class="phase-balance-legend">Net: + afname / − terug · Accu: + laden / − ontladen</small></div>`;
};
const tile=(label,value,detail,art,color)=>`<section class="tile source" style="--accent:${color}"><div class="eyebrow">${label}</div><div class="art">${art}</div><div class="value">${value}</div><div class="detail">${detail}</div>${label==='OPENBAAR NET'?gridPhaseRows():label==='ZONNECENTRALE'?solarPhaseRows():''}</section>`;
const equipment=(label,value,detail,art,color,rows='')=>`<section class="tile equip ${label==='LAADPAAL'?'ev-equipped':''}" style="--accent:${color}"><div class="eyebrow">${label}</div><div class="art">${art}</div><div class="value">${value}</div><div class="detail">${detail}</div>${rows?`<div class="data" style="margin-top:10px">${rows}</div>`:''}</section>`;
const battery=b=>{const p=b.p;const fraction=p===null?null:Math.abs(p)/b.max_vermogen_w*100;const eta=p===null||Math.abs(p)<=limit||b.energy===null?null:(p>0?b.capaciteit_kwh-b.energy:b.energy)/(Math.abs(p)/1000);let temp=b.t===null?'—':fmt(b.t,1)+' '+esc(st(b.tempid)?.attributes.unit_of_measurement||'°C');return `<section class="battery" style="--accent:${b.color}"><div class="bathead"><div><div class="eyebrow">OPSLAGMODULE 0${b.i+1}</div><div class="batname">${esc(b.naam)}</div></div><div class="status"><i style="background:${b.color}"></i>${b.mode}</div></div><div class="batvisual"><div class="batteryart ${p!==null&&Math.abs(p)>limit?'energized':''}">${batteryArt(b)}</div><div class="batnumbers"><span class="eyebrow">LAADNIVEAU</span><strong>${b.soc===null?'—':fmt(b.soc)}<small>%</small></strong><div class="detail">${kwh(b.energy)} opgeslagen</div><div class="bpower">${watts(p)}</div><div class="detail">${p===null?'Geen vermogensmeting':p>limit?'Naar de accu':p< -limit?'Uit de accu':'Stand-byverbruik'}</div></div></div><div class="gaugecaption"><span>Omvormerbelasting</span><b>${pct(fraction)}</b></div><div class="segments">${Array.from({length:20},(_,i)=>`<i style="background:${fraction!==null&&fraction>i*5?'var(--accent)':'#25384b'};opacity:${fraction!==null&&fraction>i*5?'.9':'.65'}"></i>`).join('')}</div><div class="specgrid"><div><span>Vrije opslag</span><b>${kwh(b.energy===null?null:b.capaciteit_kwh-b.energy)}</b></div><div><span>${p!==null&&p>limit?'Tot 100%':p!==null&&p< -limit?'Tot 0%':'Resterende tijd'} · indicatie</span><b>${duration(eta)}</b></div><div><span>AC-stroom</span><b>${fmt(b.ac,2)} A</b></div><div><span>Accutemperatuur</span><b>${temp}</b></div></div><div class="tech"><div class="techlabel">TECHNISCHE GEGEVENS</div>${row('Nominale capaciteit',kwh(b.capaciteit_kwh))}${row('Nominaal AC-vermogen',watts(b.max_vermogen_w))}${row('AC-spanning',measure(b.spanning,'V'))}${row('Frequentie',measure(b.frequentie,'Hz',2))}${row('Afgenomen totaal',kwh(day(b.afgenomen_totaal)))}${row('Teruggeleverd totaal',kwh(day(b.teruggeleverd_totaal)))}${row('DC-spanning',measure(b.dc_spanning,'V'))}${row('DC-stroom',measure(b.dc_stroom,'A',2))}${row('Omvormerstatus',esc(st(b.omvormer_status)?.state||'—'))}${row('Batterijvermogen',fmt(num(b.batterijvermogen),1)+' W')}${row('Marstek AC-vermogen',fmt(num(b.ac_vermogen),1)+' W')}${row('Conversierendement',measure(b.rendement,'%',1))}${row('Cycli',fmt(num(b.cycli)))}${row('Geladen vandaag',kwh(day(b.geladen_vandaag)))}${row('Ontladen vandaag',kwh(day(b.ontladen_vandaag)))}${row('Fase',b.fase?esc(b.fase):'Niet ingesteld')}</div><div class="batteryfoot"><span>Meter: ${p===null?'onbekend':'beschikbaar'}</span><span>Modbus: ${num(b.ac_stroom)===null?'onbekend':'beschikbaar'}</span></div></section>`;};
const flowShare=(label,n,t,c)=>`<div class="flowshare"><span><i style="background:${c}"></i>${label}</span><b>${kw(n)}</b><small>${pct(share(n,t))}</small></div>`;
const pvDays=day(cfg.zonnepanelen.opwek_vandaag), importDay=day(cfg.p1.afname_vandaag), exportDay=day(cfg.p1.teruglevering_vandaag), chargedDay=total(bat.map(b=>day(b.geladen_vandaag))), dischargedDay=total(bat.map(b=>day(b.ontladen_vandaag)));
const phaseCard=i=>{let f=cfg.p1.fasen[i], a=power(f.afname), e=power(f.teruglevering), net=a===null||e===null?null:a-e, amp=reading(f.stroom,'A'), voltage=reading(f.spanning,'V');return `<section class="phasecard"><div class="phasehead"><b>L${i+1}</b><span>FASE ${i+1}</span></div><div class="phasevalue">${kw(pvph[i])}<small>PV-productie</small></div>${row('PV-spanning',measure(cfg.zonnepanelen.spanningen[i],'V'))}${row('PV-stroom',measure(cfg.zonnepanelen.stromen[i],'A',2))}${row('Netto netvermogen',net===null?'—':kw(Math.abs(net))+' '+(net>limit?'afname':net< -limit?'terug':'balans'))}${row('Netspanning',fmt(voltage,1)+' V')}${row('Netstroom',fmt(amp,2)+' A')}${cfg.nominaal_aansluiting_a&&amp!==null?row('Belasting aansluiting',pct(100*amp/cfg.nominaal_aansluiting_a)):''}</section>`;};
const diag=(label,id,isValid)=>`<div class="diag"><i style="background:${isValid?'#39e5bc':'#ffb65e'}"></i><div><b>${label}</b><small>${isValid?'Beschikbaar':'Geen geldige data'} · ${fresh(id)}</small></div></div>`;
const date=new Date().toLocaleString('nl-NL',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
return `<div class="energy control inline-flow">${section('01','LIVE ENERGIEDISTRIBUTIE','Richting en vermogen in realtime')}
<div class="flowbox"><div class="flowtop"><div class="statusline"><i></i>${systemMode}</div><div class="detail">${netMode}</div></div><div class="flow-scroll"><div class="flow-layout"><div class="three flow-sources">${tile('ZONNECENTRALE',kw(pv),pv===null?'Fasen onvolledig':pv>limit?'Productie actief':'Geen positieve productie',solarArt,'#f6d372')}${tile('OVERIGE WONING',homeKW,homeLabel,houseArt,'#d5e6f4')}${tile('OPENBAAR NET',kw(grid===null?null:Math.abs(grid)),grid===null?'P1 onbekend':grid>limit?'Afname':grid< -limit?'Teruglevering':'In balans',gridArt,colorGrid)}</div><div class="pipes">${flow}<div class="buslabel"><span>⚡ AC VERDEELNET</span></div></div><div class="five miniaccus flow-loads">${equipment('WARMTEPOMP',kw(hpPower),hpMode,heatpumpArt,'#71bdfb',`${row('Thermisch vermogen',kw(power(cfg.warmtepomp.thermisch_vermogen)))}${row('COP',fmt(num(cfg.warmtepomp.cop) ?? (wpTotal>limit&&power(cfg.warmtepomp.thermisch_vermogen)!==null?power(cfg.warmtepomp.thermisch_vermogen)/wpTotal:null),2))}${row('Modus',cfg.warmtepomp.modus?esc(st(cfg.warmtepomp.modus)?.state||'—'):'—')}`)}${equipment('BOILER / TAPWATER',kw(boilerPower),boilerMode,boilerArt,'#ffb65e',`${row('Temperatuur boven',measure(cfg.boiler.temperatuur_boven,'°C',1))}${row('Temperatuur midden',measure(cfg.boiler.temperatuur_midden,'°C',1))}${row('Modus',cfg.boiler.modus?esc(st(cfg.boiler.modus)?.state||'—'):'—')}`)}${equipment('LAADPAAL',kw(evPower),evPower===null?'Meting onbekend':evPower>5?'Auto laden':'Geen laadvermogen',evArt,'#8bd9ed',evph.map((w,i)=>row('L'+(i+1),w===null?'—':fmt(w,0)+' W')).join(''))}${bat.map(b=>`<div style="--accent:${b.color}"><div class="miniart">${batteryArt({...b,i:b.i+10})}</div><div><b>${esc(b.naam)}</b><small>${b.mode} · ${watts(b.p)} · ${pct(b.soc)}</small><small>Temp.: ${b.t===null?'—':fmt(b.t,1)+' °C'}</small><small>Modbus laden: ${watts(num(b.register_laden))}</small><small>Modbus ontladen: ${watts(num(b.register_ontladen))}</small></div></div>`).join('')}</div></div></div></div>
</div>`;

}

export function batteryDetails(states,hass){
const variables={"rustgrens_w": 20, "accus": [{"naam": "Accu 1", "naam_sensor": "sensor.energie_balans_fase_1_accunaam", "ac_stroom": "sensor.energie_balans_fase_1_ac_current", "handmatig_laden": "number.energie_balans_fase_1_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_1_manual_discharge_power", "register_laden": "number.energie_balans_fase_1_set_charge_power", "register_ontladen": "number.energie_balans_fase_1_set_discharge_power", "meter": "sensor.energie_balans_fase_1_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_1_battery_soc", "temperatuur": "sensor.energie_balans_fase_1_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_1_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_1_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_1_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_1_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_1_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_1_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_1_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_1_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_1_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_1_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_1_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_1_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_1_inverter_state", "rendement": "sensor.energie_balans_fase_1_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_1_battery_power", "ac_vermogen": "sensor.energie_balans_fase_1_ac_power"}, {"naam": "Accu 2", "naam_sensor": "sensor.energie_balans_fase_2_accunaam", "ac_stroom": "sensor.energie_balans_fase_2_ac_current", "handmatig_laden": "number.energie_balans_fase_2_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_2_manual_discharge_power", "register_laden": "number.energie_balans_fase_2_set_charge_power", "register_ontladen": "number.energie_balans_fase_2_set_discharge_power", "meter": "sensor.energie_balans_fase_2_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_2_battery_soc", "temperatuur": "sensor.energie_balans_fase_2_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_2_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_2_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_2_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_2_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_2_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_2_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_2_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_2_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_2_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_2_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_2_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_2_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_2_inverter_state", "rendement": "sensor.energie_balans_fase_2_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_2_battery_power", "ac_vermogen": "sensor.energie_balans_fase_2_ac_power"}, {"naam": "Accu 3", "naam_sensor": "sensor.energie_balans_fase_3_accunaam", "ac_stroom": "sensor.energie_balans_fase_3_ac_current", "handmatig_laden": "number.energie_balans_fase_3_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_3_manual_discharge_power", "register_laden": "number.energie_balans_fase_3_set_charge_power", "register_ontladen": "number.energie_balans_fase_3_set_discharge_power", "meter": "sensor.energie_balans_fase_3_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_3_battery_soc", "temperatuur": "sensor.energie_balans_fase_3_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_3_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_3_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_3_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_3_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_3_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_3_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_3_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_3_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_3_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_3_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_3_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_3_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_3_inverter_state", "rendement": "sensor.energie_balans_fase_3_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_3_battery_power", "ac_vermogen": "sensor.energie_balans_fase_3_ac_power"}], "p1": {"afname": "sensor.esp32_p1_meter_actueel_afgenomen_vermogen", "teruglevering": "sensor.esp32_p1_meter_actueel_teruggeleverd_vermogen", "tarief": "sensor.esp32_p1_meter_actief_tarief", "fasen": [{"afname": "sensor.esp32_p1_meter_afname_l1", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l1", "spanning": "sensor.esp32_p1_meter_spanning_l1", "stroom": "sensor.esp32_p1_meter_stroom_l1"}, {"afname": "sensor.esp32_p1_meter_afname_l2", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l2", "spanning": "sensor.esp32_p1_meter_spanning_l2", "stroom": "sensor.esp32_p1_meter_stroom_l2"}, {"afname": "sensor.esp32_p1_meter_afname_l3", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l3", "spanning": "sensor.esp32_p1_meter_spanning_l3", "stroom": "sensor.esp32_p1_meter_stroom_l3"}], "afname_vandaag": null, "teruglevering_vandaag": null}, "zonnepanelen": {"teken_opwek": 1, "fasen": ["sensor.elektrameter_zonnepanelen_actief_vermogen_l1", "sensor.elektrameter_zonnepanelen_actief_vermogen_l2", "sensor.elektrameter_zonnepanelen_actief_vermogen_l3"], "opwek_vandaag": "sensor.energiecentrale_pv_opwek_dag", "spanningen": ["sensor.elektrameter_zonnepanelen_spanning_l1", "sensor.elektrameter_zonnepanelen_spanning_l2", "sensor.elektrameter_zonnepanelen_spanning_l3"], "stromen": ["sensor.elektrameter_zonnepanelen_stroom_l1", "sensor.elektrameter_zonnepanelen_stroom_l2", "sensor.elektrameter_zonnepanelen_stroom_l3"], "totaal": "sensor.elektrameter_zonnepanelen_actief_vermogen", "afgenomen_totaal": "sensor.elektrameter_zonnepanelen_afgenomen_energie", "teruggeleverd_totaal": "sensor.elektrameter_zonnepanelen_teruggeleverde_energie"}, "warmtepomp": {"vermogen": "sensor.daikin_altherma_4_opgenomen_vermogen", "thermisch_vermogen": "sensor.daikin_altherma_4_thermisch_vermogen_warmtepomp", "cop": null, "modus": "sensor.daikin_altherma_4_actuele_bedrijfsstatus", "aanvoer": null, "retour": null, "buiten": null, "bron": null}, "boiler": {"vermogen": null, "temperatuur_boven": "sensor.warmtepomp_regeling_pt1000_1", "temperatuur_midden": "sensor.daikin_altherma_4_boilertemperatuur", "temperatuur_onder": null, "setpoint": null, "modus": "sensor.daikin_altherma_4_actuele_bedrijfsstatus", "bron": null}, "nominaal_aansluiting_a": null};

const cfg = JSON.parse(JSON.stringify(variables));
// Discover P1 phase sensors only when the name, phase and unit match uniquely.
const p1find=(phase,kind)=>{const unit=kind==='spanning'?['v']:kind==='stroom'?['a']:['w','kw'];const words={spanning:/spanning|voltage/,stroom:/stroom|current/,afname:/afgenomen|afname|import|consumption/,teruglevering:/teruggeleverd|teruglevering|export|production/};const matches=Object.keys(states).filter(id=>id.startsWith('sensor.esp32_p1_meter_')&&new RegExp('(?:^|_)l'+phase+'(?:_|$)').test(id)&&words[kind].test(id)&&unit.includes(String(states[id].attributes.unit_of_measurement||'').toLowerCase()));return matches.length===1?matches[0]:null;};
cfg.p1.fasen.forEach((f,i)=>{for(const kind of ['afname','teruglevering','spanning','stroom']) if(!f[kind])f[kind]=p1find(i+1,kind);});
const resolve = id => { if(!id)return null; const valid=k=>states[k]&&!['unknown','unavailable',''].includes(String(states[k].state)); if(valid(id))return id; const prefixes=['elektrameter_zonnepanelen','thuisaccu_1','thuisaccu_2','thuisaccu_3']; const prefix=prefixes.find(p=>id.startsWith('sensor.'+p+'_')); if(!prefix)return states[id]?id:null; const base='sensor.'+prefix+'_'; const field=id.slice(base.length); const candidates=[id,base+'elektrameter_'+field,base+prefix+'_'+field]; const keys=Object.keys(states).filter(k=>valid(k)&&candidates.some(c=>k===c||(k.startsWith(c+'_')&&/^\d+$/.test(k.slice(c.length+1))))); return keys.length===1?keys[0]:states[id]?id:null; };
const st = id => {const k=resolve(id);return k?states[k]:undefined;};
const num = id => { const s = st(id); if (!s || String(s.state).trim() === '' || !Number.isFinite(Number(s.state))) return null; return Number(s.state); };
const power = id => { const n = num(id); if(n === null) return null; const u = String(st(id).attributes.unit_of_measurement || '').toLowerCase(); return u === 'kw' ? n*1000 : u === 'w' ? n : null; };
const fmt = (n,d=0) => n === null ? '—' : n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
const kw = n => n === null ? '— kW' : fmt(n/1000,3)+' kW';
const watts = n => n === null ? '— W' : fmt(Math.abs(n))+' W';
const total = a => a.every(x=>x!==null) ? a.reduce((x,y)=>x+y,0) : null;
const mul = (a,b) => a===null?null:a*b;
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const limit = Number(cfg.rustgrens_w);
const pick = (explicit, anchor, type) => {
  if(explicit) return explicit;
  const match=anchor.match(/^(.*)_ac_stroom(_\d+)?$/); if(!match) return null;
  const [_,prefix,suffix=''] = match;
  const names = type==='soc' ? ['battery_soc','battery_state_of_charge','soc','batterij_soc','accu_soc','batterij_laadstatus','batterij_laadniveau','laadniveau','laadstatus','state_of_charge','batterij_lading','accu_laadniveau','batterij_percentage','accu_percentage','batterij_capaciteit','batterij_laadpercentage','accu_laadpercentage'] : ['battery_temperature','battery_temp','batterij_temperatuur','accu_temperatuur','temperatuur_batterij'];
  const valid = id => { const s=st(id); if(!s) return false; const unit=s.attributes.unit_of_measurement; return type==='soc'?unit==='%': ['°C','°F'].includes(unit); };
  for(const name of names){const id=prefix+'_'+name+suffix; if(valid(id)) return id;}
  const re=type==='soc'? /(?:\bsoc\b|state.of.charge|laadniveau|laadpercentage|laadstatus|charge.level|battery.level|batterij.lading)/i : /(?:battery|batterij|accu).*(?:temp|temperatuur)|(?:temp|temperatuur).*(?:battery|batterij|accu)/i;
  const candidates=Object.keys(states).filter(id=>id.startsWith(prefix+'_') && (suffix?id.endsWith(suffix):!/_\d+$/.test(id)) && valid(id)).filter(id=>{const s=st(id);const name=id.slice(prefix.length+1, suffix?-suffix.length:undefined).replace(/_/g,' ');return re.test(name+' '+(s.attributes.friendly_name||'')) && !/(?:min|max|minimum|maximum|target|doel|reserve|limit|grens|drempel|alarm|warning)/i.test(name);});
  return candidates.length===1 ? candidates[0] : null;
};
const bat=cfg.accus.map((b,i)=>{
  const configuredName=st(b.naam_sensor)?.state;
  const naam=configuredName && !['unknown','unavailable'].includes(configuredName) ? configuredName : b.naam;
  const socid=pick(b.soc,b.ac_stroom,'soc'), tempid=b.temperatuur;
  let soc=num(socid); if(soc!==null&&(soc<0||soc>100))soc=null;
  const p=mul(power(b.meter),b.teken_laden); const ac=num(b.meter_stroom) ?? num(b.ac_stroom); const t=num(tempid);
  const forced=st('select.energie_balans_fase_'+(i+1)+'_force_mode')?.state;
  const autoReady=st('binary_sensor.energie_balans_fase_'+(i+1)+'_auto')?.state==='on' && ((forced==='discharge' && num(b.register_ontladen)===0)||(forced==='charge' && num(b.register_laden)===0));
  const mode=p===null?'Onbekend':p>limit?'Laden':p< -limit?'Ontladen':autoReady?'Auto gereed':'Stand-by';
  const color=p===null?'#8293a8':p>limit?'#36dfb0':p< -limit?'#ffb65e':'#8fa6c3';
  const cap=num(b.capaciteit_sensor) ?? b.capaciteit_kwh; const energy=num(b.opgeslagen) ?? (soc===null?null:soc*cap/100); return {...b,naam,fase:st(b.naam_sensor)?.attributes?.p1_fase||null,capaciteit_kwh:cap,i,soc,socid,t,tempid,p,ac,mode,color,energy};
}).sort((a,b)=>a.naam.replace(/ · (?:L[123]|Fase onbekend)$/,'').localeCompare(b.naam.replace(/ · (?:L[123]|Fase onbekend)$/,''),'nl',{numeric:true,sensitivity:'base'})||a.i-b.i);
const pvph=cfg.zonnepanelen.fasen.map((id,i)=>{const mapped="sensor.energie_balans_zonnepanelen_l"+(i+1)+"_vermogen";return mul(power(states[mapped]?mapped:id),cfg.zonnepanelen.teken_opwek);});
const pv=mul(power(cfg.zonnepanelen.totaal),cfg.zonnepanelen.teken_opwek) ?? total(pvph); const gridIn=power(cfg.p1.afname), gridOut=power(cfg.p1.teruglevering);
const grid=gridIn===null||gridOut===null?null:gridIn-gridOut;
const bp=total(bat.map(b=>b.p));
const ch=total(bat.map(b=>b.p===null?null:Math.max(0,b.p)));
const dis=total(bat.map(b=>b.p===null?null:Math.max(0,-b.p)));
const wpTotal=power(cfg.warmtepomp.vermogen);
const modeRaw=String(st(cfg.warmtepomp.modus)?.state||'').toLowerCase().replace(/_/g,' ');
const isWW=/tapwater|sanitair|domestic hot water|\bdhw\b|warm water|\bsww\b|\bww\b|boiler/.test(modeRaw);
const isCV=/ruimteverwarming|space heating|\bcv\b|verwarmen|heating|koelen|cooling/.test(modeRaw)&&!isWW;
const dedicatedBoiler=power(cfg.boiler.vermogen);
const shared= !cfg.boiler.vermogen;
const hpPower=shared&&isWW&&wpTotal!==null?0:wpTotal;
const boilerPower=shared?(wpTotal===null?null:isWW?wpTotal:isCV||Math.abs(wpTotal)<=limit?0:null):dedicatedBoiler;
const stored=total(bat.map(b=>b.energy)); const capacity=bat.reduce((a,b)=>a+b.capaciteit_kwh,0);
const soc=stored===null?null:stored/capacity*100;
const partialBP=bat.reduce((sum,b)=>sum+(b.p??0),0);
const estimated=bp===null;
const siteLoad=pv===null||grid===null?null:pv+grid-partialBP;
const knownHeatLoads=wpTotal===null?null:shared?wpTotal:dedicatedBoiler===null?null:wpTotal+dedicatedBoiler;
const evph=[1,2,3].map(n=>{
  const status=[1,2,3].map(i=>states['sensor.energie_balans_fase_'+i+'_status']?.attributes).find(a=>a?.p1_fase==='L'+n);
  const w=power(status?.laadpaalmeter_fase);
  return w===null||w<0?null:w;
}); const evTotal=power(states['sensor.energie_balans_softwareversie']?.attributes?.laadpaalmeter); const evPower=evTotal!==null&&evTotal>=0?evTotal:total(evph);
const home=siteLoad===null||knownHeatLoads===null||evPower===null?null:siteLoad-knownHeatLoads-evPower;
const homeValid=home!==null&&home>=-limit; const load=homeValid?Math.max(0,home):null;
const homeLabel=estimated?'Schatting · ontbrekende accumetingen inbegrepen':'Exclusief verwarming, accu’s en laadpaal';
const homeKW=(estimated&&load!==null?'≈ ':'')+kw(load);
const hpMode=wpTotal===null?'Onbekend':isWW?'Tapwaterbedrijf':isCV?'CV / ruimtebedrijf':wpTotal>limit?'Actief · modus onbekend':'Stand-by';
const boilerMode=shared?(isWW?'Via warmtepomp · tapwater':isCV?'Geen tapwaterbedrijf':'Modus onbekend'):boilerPower===null?'Onbekend':boilerPower>limit?'Verwarmen':'Stand-by';
const heatTotal=knownHeatLoads;
const warnings=[];
if(pv===null)warnings.push('PV-totaal ontbreekt: controleer L1, L2 en L3.');
if(pv!==null&&pv< -limit)warnings.push('PV meet netto afname; controleer de meetrichting bij productie overdag.');
if(grid===null)warnings.push('P1: actueel afname- en/of terugleververmogen ontbreekt.');
if(bp===null)warnings.push('Een of meer accumeters ontbreken. Overige woning bevat dan ook het onbekende netto accuvermogen; dit is geen exacte woningmeting.');
if(wpTotal===null)warnings.push('Daikin elektrisch vermogen ontbreekt of is niet beschikbaar.');
if(shared&&wpTotal!==null&&!isWW&&!isCV&&Math.abs(wpTotal)>limit)warnings.push('WP-verbruik is bekend, maar CV/tapwatermodus niet herkend; geen aparte boilertoerekening.');
if(bat.some(b=>b.soc===null))warnings.push('SOC ontbreekt bij '+bat.filter(b=>b.soc===null).map(b=>b.naam).join(', ')+'. Vul zo nodig de SOC-entiteit in.');
if(home!==null&&!homeValid)warnings.push('Energiebalans is negatief: controleer meetrichtingen of de warmtepomp/boiler-sensoren.');
const svg=(body,view='0 0 160 110')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" ${view==='0 0 500 112'?'preserveAspectRatio="none"':''} aria-hidden="true">${body}</svg>`;
const skyArt=pv===null?'':pv<=0?`<path d="M132 8a19 19 0 1 0 6 30 18 18 0 0 1-6-30Z" fill="#dde7f4" stroke="#f7fbff" stroke-width="1"/>`:pv>700?`<circle cx="121" cy="24" r="26" fill="url(#sunhalo)"/><circle cx="121" cy="24" r="11" fill="#ffd775"/><g stroke="#ffd775" stroke-width="2" stroke-linecap="round"><path d="M121 5v5m0 28v5m-19-19h5m28 0h5m-32-13 4 4m19 19 4 4m0-27-4 4m-19 19-4 4"/></g>`:`<g fill="#d5e0ea" stroke="#f4f8fc" stroke-width="1.2"><path d="M91 28a9 9 0 0 1 8-9 13 13 0 0 1 25-2 10 10 0 1 1 5 19H99a8 8 0 0 1-8-8Z"/></g>`;
const windowColor=states['light.woonkamer_woonkamer']?.state==='on'?'#ffd887':'#455c75';
const solarArt=svg(`<defs><linearGradient id="pvface" x2="1" y2="1"><stop stop-color="#3687bc"/><stop offset="1" stop-color="#102c58"/></linearGradient><radialGradient id="sunhalo"><stop stop-color="#ffd775" stop-opacity=".6"/><stop offset="1" stop-color="#ffd775" stop-opacity="0"/></radialGradient></defs><ellipse cx="79" cy="97" rx="68" ry="8" fill="#000" opacity=".28"/>${skyArt}<path d="M54 72v20l-16 7h66l-14-7V60" fill="#485b71" stroke="#8497af"/><path d="M14 69 44 31 144 47 114 87 14 75Z" fill="#536d8c"/><path d="M14 69 44 31 144 47 114 81Z" fill="url(#pvface)" stroke="#a8d7f0" stroke-width="1.5"/><g fill="none" stroke="#8ac4e7" stroke-width=".8" opacity=".8"><path d="M24 56 124 72M34 44 134 59M39 73 69 35M64 76 94 39M89 79 119 43"/></g><path d="M114 81 144 47v6l-30 34z" fill="#20354f"/>`);
const houseArt=svg(`<defs><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#e1e9ed"/><stop offset="1" stop-color="#8b9db2"/></linearGradient><linearGradient id="roof" x2="1" y2="1"><stop stop-color="#607d9f"/><stop offset="1" stop-color="#253c55"/></linearGradient></defs><ellipse cx="82" cy="98" rx="65" ry="8" fill="#000" opacity=".3"/><path d="M23 51 84 67v29L23 80Z" fill="url(#wall)"/><path d="M84 67 136 40v40L84 96Z" fill="#667e97"/><path d="M17 51 48 15 104 33 84 70Z" fill="url(#roof)" stroke="#829cb6"/><path d="M48 15 104 10 143 39 84 70 104 33Z" fill="#30475f" stroke="#829cb6"/><path d="M35 59 51 63v14l-16-4Z" fill="${windowColor}"/><path d="M59 66 73 70v23l-14-4Z" fill="#455c75"/><path d="M95 66 109 59v16l-14 7Zm20-10 13-7v16l-13 7Z" fill="${windowColor}"/>`);
const gridArt=svg(`<ellipse cx="80" cy="99" rx="54" ry="7" fill="#000" opacity=".3"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M58 97 73 18 82 8 95 18 111 97M70 32h28M65 51h38M61 73h46M73 18l25 14-33 19 42 22-49 24m37-79L70 32l33 19-42 22 50 24" stroke="#566e8c" stroke-width="4"/><path d="M48 28h69l-19 9H69Zm-8 22h85l-22 10H65Z" stroke="#a5bad1" stroke-width="3"/><path d="M48 28v9m69-9v9M40 50v9m85-9v9" stroke="#f2c579" stroke-width="2"/><path d="M55 97 70 18 79 8M58 73h46M62 51h39" stroke="#c2d3e2" stroke-width="1.5"/></g>`);

const heatpumpArt=svg(`<defs><linearGradient id="hpbody" x2="1" y2="1"><stop stop-color="#cfd9e3"/><stop offset="1" stop-color="#71879b"/></linearGradient><linearGradient id="hpface" x2="1" y2="1"><stop stop-color="#11283a"/><stop offset="1" stop-color="#203d55"/></linearGradient></defs><ellipse cx="80" cy="100" rx="58" ry="8" fill="#000" opacity=".3"/><rect x="28" y="18" width="104" height="76" rx="10" fill="url(#hpbody)" stroke="#c8d4df"/><rect x="38" y="28" width="84" height="56" rx="8" fill="url(#hpface)" stroke="#6f8ca5"/><circle cx="66" cy="56" r="17" fill="none" stroke="#8fb2ca" stroke-width="3"/><path d="M66 39v34M49 56h34M54 44l24 24M78 44 54 68" stroke="#8fb2ca" stroke-width="1.8" opacity=".65"/><rect x="98" y="40" width="13" height="8" rx="2" fill="#59e1c0"/><rect x="98" y="54" width="16" height="8" rx="2" fill="#f3cf75"/><rect x="98" y="68" width="10" height="8" rx="2" fill="#71bdfb"/><path d="M44 94h72" stroke="#3f566d" stroke-width="4"/><path d="M44 16h72" stroke="#f9fcff" stroke-opacity=".5"/>`);
const boilerArt=svg(`<defs><linearGradient id="bbody" x2="1" y2="1"><stop stop-color="#dbe4ea"/><stop offset="1" stop-color="#7e95a9"/></linearGradient><linearGradient id="bglow" x2="0" y2="1"><stop stop-color="#ffcf73" stop-opacity=".8"/><stop offset="1" stop-color="#ff8a5f" stop-opacity=".15"/></linearGradient></defs><ellipse cx="80" cy="101" rx="52" ry="8" fill="#000" opacity=".3"/><rect x="44" y="12" width="72" height="84" rx="26" fill="url(#bbody)" stroke="#d4dee6"/><rect x="54" y="25" width="52" height="50" rx="18" fill="#102131" stroke="#6f879d"/><rect x="54" y="53" width="52" height="22" rx="0" fill="url(#bglow)"/><circle cx="80" cy="83" r="5" fill="#59e1c0"/><path d="M40 32h8m-8 18h8m-8 18h8M112 32h8m-8 18h8m-8 18h8" stroke="#8199ac" stroke-width="3" stroke-linecap="round"/>`);
const batteryArt=b=>{const i=b.i, known=b.soc!==null, f=known?b.soc:0, c=b.color, fill=f<15?'#ff8b79':'#39e5bc';
const cells=Array.from({length:10},(_,k)=>{let y=118-k*8.6;let fraction=known?Math.min(1,Math.max(0,f/10-k)):0;return `<g><path d="M43 ${y}l12 -5h63l-12 5z" fill="${fraction>0?fill:'#3c5166'}" opacity=".55"/><rect x="43" y="${y}" width="63" height="8" rx="1.7" fill="#182c40" stroke="#526a80" stroke-width=".45"/>${fraction>0?`<rect x="43" y="${y}" width="${63*fraction}" height="8" rx="1.7" fill="url(#cell${i})"/>`:''}<path d="M106 ${y}l12 -5v8l-12 5z" fill="${fraction>0?fill:'#24394e'}" opacity=".52"/></g>`}).join('');
return svg(`<defs><linearGradient id="metal${i}" x2="1" y2="1"><stop stop-color="#f3f6f7"/><stop offset=".3" stop-color="#b9c9d6"/><stop offset="1" stop-color="#64778b"/></linearGradient><linearGradient id="side${i}" x2="1" y2="1"><stop stop-color="#7e95aa"/><stop offset="1" stop-color="#263e54"/></linearGradient><linearGradient id="cell${i}" x2="0" y2="1"><stop stop-color="${fill}"/><stop offset="1" stop-color="${fill}" stop-opacity=".32"/></linearGradient><linearGradient id="glass${i}" x2="1" y2="1"><stop stop-color="#b4e8ff" stop-opacity=".16"/><stop offset=".5" stop-color="#b4e8ff" stop-opacity="0"/></linearGradient></defs><ellipse cx="98" cy="155" rx="80" ry="10" fill="#000" opacity=".55"/><path d="M18 146l29 -13h115l-27 21H32z" fill="#243a4b" stroke="#53718a"/><path d="M18 146v6l14 9h103l27-7v-8l-27 8H32z" fill="#0a1724"/><path d="M29 30l28-17h92l14 12v105l-29 17H41l-12-9z" fill="url(#side${i})" stroke="#a1b5c3"/><path d="M29 30l28-17h92l14 12-29 16H41z" fill="#d9e3eb"/><rect x="29" y="30" width="106" height="117" rx="9" fill="url(#metal${i})" stroke="#d5e1e9"/><rect x="36" y="37" width="92" height="94" rx="5" fill="#0b1c2b" stroke="#7990a3"/>${cells}<rect x="36" y="37" width="92" height="94" rx="5" fill="url(#glass${i})"/>${known?'':`<text x="82" y="86" text-anchor="middle" font-size="9" fill="#c6d9e7">SOC ONBEKEND</text>`}<text x="42" y="141" font-size="5.5" font-weight="bold" letter-spacing="1" fill="#31485a">MARSTEK / VENUS</text><circle cx="122" cy="139" r="3" fill="${c}"/><path d="M145 48l10-6m-10 12 10-6m-10 12 10-6m-10 67 10-6m-10 12 10-6" stroke="#182b3c" stroke-width="2"/><path d="M49 22h66l8 5H42z" fill="#9cabb7"/>`,'0 0 180 170');};
const colorGrid=grid===null?'#8293a8':grid>limit?'#ffb65e':grid< -limit?'#67bfff':'#8293a8';
// Positive branch value injects energy into the bus. Negative draws from it.
const branches=[{x:60,y:120,p:hpPower===null?null:-hpPower,c:'#71bdfb'},{x:100,y:0,p:pv,c:'#f3cf75'},{x:180,y:120,p:boilerPower===null?null:-boilerPower,c:'#ffb65e'},{x:300,y:0,p:load===null?null:-load,c:'#d5e6f4',estimate:estimated},...bat.map((b,i)=>({x:300+i*120,y:120,p:b.p===null?null:-b.p,c:b.color})),{x:500,y:0,p:grid,c:colorGrid}];
const track=(x1,y1,x2,y2,p,c,estimate=false)=>{const active=p!==null&&Math.abs(p)>limit;const a=p<0?[x2,y2,x1,y1]:[x1,y1,x2,y2];const d=`M${a[0]} ${a[1]}L${a[2]} ${a[3]}`;return `<path d="${d}" stroke="#273b50" stroke-width="8" fill="none"/><path d="${d}" stroke="${p===null?'#526579':active?c:'#67839c'}" stroke-width="1.5" fill="none" ${p===null||estimate?'stroke-dasharray="3 4"':''}/>${active?`<path class="moving" d="${d}" stroke="${c}" stroke-width="3" stroke-dasharray="5 13" stroke-linecap="round" fill="none" opacity="${estimate?.65:1}"/><path d="M-5 -4 L1 0 L-5 4" transform="translate(${(a[0]+a[2])/2} ${(a[1]+a[3])/2}) rotate(${Math.atan2(a[3]-a[1],a[2]-a[0])*180/Math.PI})" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`:''}`;};
const nodes=[...new Set(branches.map(b=>b.x))].sort((a,b)=>a-b);
// Horizontal current is the signed cumulative injection from the left.
// Do not infer bus flows when any branch is unmeasured.
const busKnown=branches.every(b=>b.p!==null&&!b.estimate);
const horizontal=nodes.slice(0,-1).map((x,i)=>track(x,60,nodes[i+1],60,busKnown?branches.filter(b=>b.x<=x).reduce((a,b)=>a+b.p,0):null,'#8bd9ed')).join('');
const flow=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">${horizontal}${branches.map(b=>track(b.x,b.y,b.x,60,b.p,b.c,b.estimate)).join('')}${nodes.map(x=>`<circle cx="${x}" cy="60" r="2" fill="#7894ab"/>`).join('')}</svg>`;
const tariff=st(cfg.p1.tarief); const tariffText=tariff&&!['unknown','unavailable'].includes(tariff.state)?esc(tariff.state):'—';

const pct=n=>n===null?'—':fmt(n,1)+'%';
const kwh=n=>n===null?'— kWh':fmt(n,2)+' kWh';
const reading=(id,unit)=>{let n=num(id);if(n===null)return null;let u=String(st(id).attributes.unit_of_measurement||'');if(unit==='kWh'&&u==='Wh')return n/1000;return u.toLowerCase()===unit.toLowerCase()?n:null;};
const day=(id)=>reading(id,'kWh');
const fresh=id=>{let s=st(id);if(!s||!s.last_updated)return '—';let n=(Date.now()-Date.parse(s.last_updated))/1000;if(!Number.isFinite(n))return '—';return n<60?Math.max(0,Math.floor(n))+' s geleden':Math.floor(n/60)+' min geleden';};
const duration=h=>{if(h===null||!Number.isFinite(h)||h<0)return '—';let m=Math.round(h*60);return Math.floor(m/60)+' u '+String(m%60).padStart(2,'0')+' min';};
const row=(l,v)=>`<div class="meterrow"><span>${l}</span><b>${v}</b></div>`;
const measure=(id,unit,d=1)=>fmt(reading(id,unit),d)+' '+unit;
const available=bat.filter(b=>b.p!==null).length;
const charging=bat.filter(b=>b.p!==null&&b.p>limit).length;
const discharging=bat.filter(b=>b.p!==null&&b.p< -limit).length;
const idle=bat.filter(b=>b.p!==null&&Math.abs(b.p)<=limit).length;
const free=stored===null?null:capacity-stored;
const rating=bat.reduce((a,b)=>a+b.max_vermogen_w,0);
const mixed=charging>0&&discharging>0;
const netMode=grid===null?'Netmeting ontbreekt':grid>limit?'Net levert energie':grid< -limit?'Teruglevering actief':'Net vrijwel in balans';
const systemMode=bp===null?'Meetdata onvolledig':mixed?'Gemengd bedrijf':charging?'Accu’s laden':discharging?'Accu’s ontladen':'Accu’s in rust';
const pvPositive=pv===null?null:Math.max(0,pv); const pvIdle=pv===null?null:Math.max(0,-pv);
const flowValid=pvPositive!==null&&load!==null&&ch!==null&&dis!==null&&gridIn!==null&&gridOut!==null;
const sourceTotal=flowValid?pvPositive+dis+gridIn:null;
const sinkTotal=flowValid?load+ch+gridOut+pvIdle+knownHeatLoads+evPower:null;
const share=(n,t)=>n===null||t===null||t<=limit?null:100*n/t;
const section=(n,name,sub)=>`<div class="sectionhead"><span><em>${n}</em> ${name}</span><small>${sub}</small></div>`;
const metric=(label,v,desc,c)=>`<div class="metric" style="--accent:${c}"><div class="eyebrow">${label}</div><div class="mvalue">${v}</div><div class="detail">${desc}</div></div>`;
const tile=(label,value,detail,art,color)=>`<section class="tile source" style="--accent:${color}"><div class="eyebrow">${label}</div><div class="art">${art}</div><div class="value">${value}</div><div class="detail">${detail}</div></section>`;
const equipment=(label,value,detail,art,color,rows='')=>`<section class="tile equip" style="--accent:${color}"><div class="eyebrow">${label}</div><div class="art">${art}</div><div class="value">${value}</div><div class="detail">${detail}</div>${rows?`<div class="data" style="margin-top:10px">${rows}</div>`:''}</section>`;
const battery=b=>{const p=b.p;const fraction=p===null?null:Math.abs(p)/b.max_vermogen_w*100;const eta=p===null||Math.abs(p)<=limit||b.energy===null?null:(p>0?b.capaciteit_kwh-b.energy:b.energy)/(Math.abs(p)/1000);let temp=b.t===null?'—':fmt(b.t,1)+' '+esc(st(b.tempid)?.attributes.unit_of_measurement||'°C');return `<section class="battery" style="--accent:${b.color}"><div class="bathead"><div><div class="eyebrow">OPSLAGMODULE 0${b.i+1}</div><div class="batname">${esc(b.naam)}</div></div><div class="status"><i style="background:${b.color}"></i>${b.mode}</div></div><div class="batvisual"><div class="batteryart ${p!==null&&Math.abs(p)>limit?'energized':''}">${batteryArt(b)}</div><div class="batnumbers"><span class="eyebrow">LAADNIVEAU</span><strong>${b.soc===null?'—':fmt(b.soc)}<small>%</small></strong><div class="detail">${kwh(b.energy)} opgeslagen</div><div class="bpower">${watts(p)}</div><div class="detail">${p===null?'Geen vermogensmeting':p>limit?'Naar de accu':p< -limit?'Uit de accu':'Stand-byverbruik'}</div></div></div><div class="gaugecaption"><span>Omvormerbelasting</span><b>${pct(fraction)}</b></div><div class="segments">${Array.from({length:20},(_,i)=>`<i style="background:${fraction!==null&&fraction>i*5?'var(--accent)':'#25384b'};opacity:${fraction!==null&&fraction>i*5?'.9':'.65'}"></i>`).join('')}</div><div class="specgrid"><div><span>Vrije opslag</span><b>${kwh(b.energy===null?null:b.capaciteit_kwh-b.energy)}</b></div><div><span>${p!==null&&p>limit?'Tot 100%':p!==null&&p< -limit?'Tot 0%':'Resterende tijd'} · indicatie</span><b>${duration(eta)}</b></div><div><span>AC-stroom</span><b>${fmt(b.ac,2)} A</b></div><div><span>Accutemperatuur</span><b>${temp}</b></div></div><div class="tech"><div class="techlabel">TECHNISCHE GEGEVENS</div>${row('Nominale capaciteit',kwh(b.capaciteit_kwh))}${row('Nominaal AC-vermogen',watts(b.max_vermogen_w))}${row('AC-spanning',measure(b.spanning,'V'))}${row('Frequentie',measure(b.frequentie,'Hz',2))}${row('Afgenomen totaal',kwh(day(b.afgenomen_totaal)))}${row('Teruggeleverd totaal',kwh(day(b.teruggeleverd_totaal)))}${row('DC-spanning',measure(b.dc_spanning,'V'))}${row('DC-stroom',measure(b.dc_stroom,'A',2))}${row('Omvormerstatus',esc(st(b.omvormer_status)?.state||'—'))}${row('Batterijvermogen',fmt(num(b.batterijvermogen),1)+' W')}${row('Marstek AC-vermogen',fmt(num(b.ac_vermogen),1)+' W')}${row('Conversierendement',measure(b.rendement,'%',1))}${row('Cycli',fmt(num(b.cycli)))}${row('Geladen vandaag',kwh(day(b.geladen_vandaag)))}${row('Ontladen vandaag',kwh(day(b.ontladen_vandaag)))}${row('Fase',b.fase?esc(b.fase):'Niet ingesteld')}</div><div class="batteryfoot"><span>Meter: ${p===null?'onbekend':'beschikbaar'}</span><span>Modbus: ${num(b.ac_stroom)===null?'onbekend':'beschikbaar'}</span></div></section>`;};
const flowShare=(label,n,t,c)=>`<div class="flowshare"><span><i style="background:${c}"></i>${label}</span><b>${kw(n)}</b><small>${pct(share(n,t))}</small></div>`;
const pvDays=day(cfg.zonnepanelen.opwek_vandaag), importDay=day(cfg.p1.afname_vandaag), exportDay=day(cfg.p1.teruglevering_vandaag), chargedDay=total(bat.map(b=>day(b.geladen_vandaag))), dischargedDay=total(bat.map(b=>day(b.ontladen_vandaag)));
const phaseCard=i=>{let f=cfg.p1.fasen[i], a=power(f.afname), e=power(f.teruglevering), net=a===null||e===null?null:a-e, amp=reading(f.stroom,'A'), voltage=reading(f.spanning,'V');return `<section class="phasecard"><div class="phasehead"><b>L${i+1}</b><span>FASE ${i+1}</span></div><div class="phasevalue">${kw(pvph[i])}<small>PV-productie</small></div>${row('PV-spanning',measure(cfg.zonnepanelen.spanningen[i],'V'))}${row('PV-stroom',measure(cfg.zonnepanelen.stromen[i],'A',2))}${row('Netto netvermogen',net===null?'—':kw(Math.abs(net))+' '+(net>limit?'afname':net< -limit?'terug':'balans'))}${row('Netspanning',fmt(voltage,1)+' V')}${row('Netstroom',fmt(amp,2)+' A')}${cfg.nominaal_aansluiting_a&&amp!==null?row('Belasting aansluiting',pct(100*amp/cfg.nominaal_aansluiting_a)):''}</section>`;};
const diag=(label,id,isValid)=>`<div class="diag"><i style="background:${isValid?'#39e5bc':'#ffb65e'}"></i><div><b>${label}</b><small>${isValid?'Beschikbaar':'Geen geldige data'} · ${fresh(id)}</small></div></div>`;
const date=new Date().toLocaleString('nl-NL',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
return `<div class="energy control">${section('02','OPSLAGSTATION','Individuele accubewaking · maximaal '+kw(rating))}<div class="batterygrid">${bat.map(battery).join('')}</div><div class="footnote">Tijd tot 0% of 100% is een theoretische indicatie bij gelijkblijvend AC-vermogen, zonder verliezen of ingestelde SOC-grenzen.</div>
</div>`;

}

export function technicalHeader(states,hass){
const variables={"rustgrens_w": 20, "accus": [{"naam": "Accu 1", "naam_sensor": "sensor.energie_balans_fase_1_accunaam", "ac_stroom": "sensor.energie_balans_fase_1_ac_current", "handmatig_laden": "number.energie_balans_fase_1_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_1_manual_discharge_power", "register_laden": "number.energie_balans_fase_1_set_charge_power", "register_ontladen": "number.energie_balans_fase_1_set_discharge_power", "meter": "sensor.energie_balans_fase_1_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_1_battery_soc", "temperatuur": "sensor.energie_balans_fase_1_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_1_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_1_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_1_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_1_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_1_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_1_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_1_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_1_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_1_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_1_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_1_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_1_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_1_inverter_state", "rendement": "sensor.energie_balans_fase_1_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_1_battery_power", "ac_vermogen": "sensor.energie_balans_fase_1_ac_power"}, {"naam": "Accu 2", "naam_sensor": "sensor.energie_balans_fase_2_accunaam", "ac_stroom": "sensor.energie_balans_fase_2_ac_current", "handmatig_laden": "number.energie_balans_fase_2_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_2_manual_discharge_power", "register_laden": "number.energie_balans_fase_2_set_charge_power", "register_ontladen": "number.energie_balans_fase_2_set_discharge_power", "meter": "sensor.energie_balans_fase_2_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_2_battery_soc", "temperatuur": "sensor.energie_balans_fase_2_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_2_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_2_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_2_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_2_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_2_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_2_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_2_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_2_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_2_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_2_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_2_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_2_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_2_inverter_state", "rendement": "sensor.energie_balans_fase_2_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_2_battery_power", "ac_vermogen": "sensor.energie_balans_fase_2_ac_power"}, {"naam": "Accu 3", "naam_sensor": "sensor.energie_balans_fase_3_accunaam", "ac_stroom": "sensor.energie_balans_fase_3_ac_current", "handmatig_laden": "number.energie_balans_fase_3_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_3_manual_discharge_power", "register_laden": "number.energie_balans_fase_3_set_charge_power", "register_ontladen": "number.energie_balans_fase_3_set_discharge_power", "meter": "sensor.energie_balans_fase_3_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_3_battery_soc", "temperatuur": "sensor.energie_balans_fase_3_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_3_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_3_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_3_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_3_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_3_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_3_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_3_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_3_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_3_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_3_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_3_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_3_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_3_inverter_state", "rendement": "sensor.energie_balans_fase_3_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_3_battery_power", "ac_vermogen": "sensor.energie_balans_fase_3_ac_power"}], "p1": {"afname": "sensor.esp32_p1_meter_actueel_afgenomen_vermogen", "teruglevering": "sensor.esp32_p1_meter_actueel_teruggeleverd_vermogen", "tarief": "sensor.esp32_p1_meter_actief_tarief", "fasen": [{"afname": "sensor.esp32_p1_meter_afname_l1", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l1", "spanning": "sensor.esp32_p1_meter_spanning_l1", "stroom": "sensor.esp32_p1_meter_stroom_l1"}, {"afname": "sensor.esp32_p1_meter_afname_l2", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l2", "spanning": "sensor.esp32_p1_meter_spanning_l2", "stroom": "sensor.esp32_p1_meter_stroom_l2"}, {"afname": "sensor.esp32_p1_meter_afname_l3", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l3", "spanning": "sensor.esp32_p1_meter_spanning_l3", "stroom": "sensor.esp32_p1_meter_stroom_l3"}], "afname_vandaag": null, "teruglevering_vandaag": null}, "zonnepanelen": {"teken_opwek": 1, "fasen": ["sensor.elektrameter_zonnepanelen_actief_vermogen_l1", "sensor.elektrameter_zonnepanelen_actief_vermogen_l2", "sensor.elektrameter_zonnepanelen_actief_vermogen_l3"], "opwek_vandaag": "sensor.energiecentrale_pv_opwek_dag", "spanningen": ["sensor.elektrameter_zonnepanelen_spanning_l1", "sensor.elektrameter_zonnepanelen_spanning_l2", "sensor.elektrameter_zonnepanelen_spanning_l3"], "stromen": ["sensor.elektrameter_zonnepanelen_stroom_l1", "sensor.elektrameter_zonnepanelen_stroom_l2", "sensor.elektrameter_zonnepanelen_stroom_l3"], "totaal": "sensor.elektrameter_zonnepanelen_actief_vermogen", "afgenomen_totaal": "sensor.elektrameter_zonnepanelen_afgenomen_energie", "teruggeleverd_totaal": "sensor.elektrameter_zonnepanelen_teruggeleverde_energie"}, "warmtepomp": {"vermogen": "sensor.daikin_altherma_4_opgenomen_vermogen", "thermisch_vermogen": "sensor.daikin_altherma_4_thermisch_vermogen_warmtepomp", "cop": null, "modus": "sensor.daikin_altherma_4_actuele_bedrijfsstatus", "aanvoer": null, "retour": null, "buiten": null, "bron": null}, "boiler": {"vermogen": null, "temperatuur_boven": "sensor.warmtepomp_regeling_pt1000_1", "temperatuur_midden": "sensor.daikin_altherma_4_boilertemperatuur", "temperatuur_onder": null, "setpoint": null, "modus": "sensor.daikin_altherma_4_actuele_bedrijfsstatus", "bron": null}, "nominaal_aansluiting_a": null};

const cfg = JSON.parse(JSON.stringify(variables));
// Discover P1 phase sensors only when the name, phase and unit match uniquely.
const p1find=(phase,kind)=>{const unit=kind==='spanning'?['v']:kind==='stroom'?['a']:['w','kw'];const words={spanning:/spanning|voltage/,stroom:/stroom|current/,afname:/afgenomen|afname|import|consumption/,teruglevering:/teruggeleverd|teruglevering|export|production/};const matches=Object.keys(states).filter(id=>id.startsWith('sensor.esp32_p1_meter_')&&new RegExp('(?:^|_)l'+phase+'(?:_|$)').test(id)&&words[kind].test(id)&&unit.includes(String(states[id].attributes.unit_of_measurement||'').toLowerCase()));return matches.length===1?matches[0]:null;};
cfg.p1.fasen.forEach((f,i)=>{for(const kind of ['afname','teruglevering','spanning','stroom']) if(!f[kind])f[kind]=p1find(i+1,kind);});
const resolve = id => { if(!id)return null; const valid=k=>states[k]&&!['unknown','unavailable',''].includes(String(states[k].state)); if(valid(id))return id; const prefixes=['elektrameter_zonnepanelen','thuisaccu_1','thuisaccu_2','thuisaccu_3']; const prefix=prefixes.find(p=>id.startsWith('sensor.'+p+'_')); if(!prefix)return states[id]?id:null; const base='sensor.'+prefix+'_'; const field=id.slice(base.length); const candidates=[id,base+'elektrameter_'+field,base+prefix+'_'+field]; const keys=Object.keys(states).filter(k=>valid(k)&&candidates.some(c=>k===c||(k.startsWith(c+'_')&&/^\d+$/.test(k.slice(c.length+1))))); return keys.length===1?keys[0]:states[id]?id:null; };
const st = id => {const k=resolve(id);return k?states[k]:undefined;};
const num = id => { const s = st(id); if (!s || String(s.state).trim() === '' || !Number.isFinite(Number(s.state))) return null; return Number(s.state); };
const power = id => { const n = num(id); if(n === null) return null; const u = String(st(id).attributes.unit_of_measurement || '').toLowerCase(); return u === 'kw' ? n*1000 : u === 'w' ? n : null; };
const fmt = (n,d=0) => n === null ? '—' : n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
const kw = n => n === null ? '— kW' : fmt(n/1000,3)+' kW';
const watts = n => n === null ? '— W' : fmt(Math.abs(n))+' W';
const total = a => a.every(x=>x!==null) ? a.reduce((x,y)=>x+y,0) : null;
const mul = (a,b) => a===null?null:a*b;
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const limit = Number(cfg.rustgrens_w);
const pick = (explicit, anchor, type) => {
  if(explicit) return explicit;
  const match=anchor.match(/^(.*)_ac_stroom(_\d+)?$/); if(!match) return null;
  const [_,prefix,suffix=''] = match;
  const names = type==='soc' ? ['battery_soc','battery_state_of_charge','soc','batterij_soc','accu_soc','batterij_laadstatus','batterij_laadniveau','laadniveau','laadstatus','state_of_charge','batterij_lading','accu_laadniveau','batterij_percentage','accu_percentage','batterij_capaciteit','batterij_laadpercentage','accu_laadpercentage'] : ['battery_temperature','battery_temp','batterij_temperatuur','accu_temperatuur','temperatuur_batterij'];
  const valid = id => { const s=st(id); if(!s) return false; const unit=s.attributes.unit_of_measurement; return type==='soc'?unit==='%': ['°C','°F'].includes(unit); };
  for(const name of names){const id=prefix+'_'+name+suffix; if(valid(id)) return id;}
  const re=type==='soc'? /(?:\bsoc\b|state.of.charge|laadniveau|laadpercentage|laadstatus|charge.level|battery.level|batterij.lading)/i : /(?:battery|batterij|accu).*(?:temp|temperatuur)|(?:temp|temperatuur).*(?:battery|batterij|accu)/i;
  const candidates=Object.keys(states).filter(id=>id.startsWith(prefix+'_') && (suffix?id.endsWith(suffix):!/_\d+$/.test(id)) && valid(id)).filter(id=>{const s=st(id);const name=id.slice(prefix.length+1, suffix?-suffix.length:undefined).replace(/_/g,' ');return re.test(name+' '+(s.attributes.friendly_name||'')) && !/(?:min|max|minimum|maximum|target|doel|reserve|limit|grens|drempel|alarm|warning)/i.test(name);});
  return candidates.length===1 ? candidates[0] : null;
};
const bat=cfg.accus.map((b,i)=>{
  const configuredName=st(b.naam_sensor)?.state;
  const naam=configuredName && !['unknown','unavailable'].includes(configuredName) ? configuredName : b.naam;
  const socid=pick(b.soc,b.ac_stroom,'soc'), tempid=b.temperatuur;
  let soc=num(socid); if(soc!==null&&(soc<0||soc>100))soc=null;
  const p=mul(power(b.meter),b.teken_laden); const ac=num(b.meter_stroom) ?? num(b.ac_stroom); const t=num(tempid);
  const forced=st('select.energie_balans_fase_'+(i+1)+'_force_mode')?.state;
  const autoReady=st('binary_sensor.energie_balans_fase_'+(i+1)+'_auto')?.state==='on' && ((forced==='discharge' && num(b.register_ontladen)===0)||(forced==='charge' && num(b.register_laden)===0));
  const mode=p===null?'Onbekend':p>limit?'Laden':p< -limit?'Ontladen':autoReady?'Auto gereed':'Stand-by';
  const color=p===null?'#8293a8':p>limit?'#36dfb0':p< -limit?'#ffb65e':'#8fa6c3';
  const cap=num(b.capaciteit_sensor) ?? b.capaciteit_kwh; const energy=num(b.opgeslagen) ?? (soc===null?null:soc*cap/100); return {...b,naam,fase:st(b.naam_sensor)?.attributes?.p1_fase||null,capaciteit_kwh:cap,i,soc,socid,t,tempid,p,ac,mode,color,energy};
}).sort((a,b)=>a.naam.replace(/ · (?:L[123]|Fase onbekend)$/,'').localeCompare(b.naam.replace(/ · (?:L[123]|Fase onbekend)$/,''),'nl',{numeric:true,sensitivity:'base'})||a.i-b.i);
const pvph=cfg.zonnepanelen.fasen.map((id,i)=>{const mapped="sensor.energie_balans_zonnepanelen_l"+(i+1)+"_vermogen";return mul(power(states[mapped]?mapped:id),cfg.zonnepanelen.teken_opwek);});
const pv=mul(power(cfg.zonnepanelen.totaal),cfg.zonnepanelen.teken_opwek) ?? total(pvph); const gridIn=power(cfg.p1.afname), gridOut=power(cfg.p1.teruglevering);
const grid=gridIn===null||gridOut===null?null:gridIn-gridOut;
const bp=total(bat.map(b=>b.p));
const ch=total(bat.map(b=>b.p===null?null:Math.max(0,b.p)));
const dis=total(bat.map(b=>b.p===null?null:Math.max(0,-b.p)));
const wpTotal=power(cfg.warmtepomp.vermogen);
const modeRaw=String(st(cfg.warmtepomp.modus)?.state||'').toLowerCase().replace(/_/g,' ');
const isWW=/tapwater|sanitair|domestic hot water|\bdhw\b|warm water|\bsww\b|\bww\b|boiler/.test(modeRaw);
const isCV=/ruimteverwarming|space heating|\bcv\b|verwarmen|heating|koelen|cooling/.test(modeRaw)&&!isWW;
const dedicatedBoiler=power(cfg.boiler.vermogen);
const shared= !cfg.boiler.vermogen;
const hpPower=shared&&isWW&&wpTotal!==null?0:wpTotal;
const boilerPower=shared?(wpTotal===null?null:isWW?wpTotal:isCV||Math.abs(wpTotal)<=limit?0:null):dedicatedBoiler;
const stored=total(bat.map(b=>b.energy)); const capacity=bat.reduce((a,b)=>a+b.capaciteit_kwh,0);
const soc=stored===null?null:stored/capacity*100;
const partialBP=bat.reduce((sum,b)=>sum+(b.p??0),0);
const estimated=bp===null;
const siteLoad=pv===null||grid===null?null:pv+grid-partialBP;
const knownHeatLoads=wpTotal===null?null:shared?wpTotal:dedicatedBoiler===null?null:wpTotal+dedicatedBoiler;
const evph=[1,2,3].map(n=>{
  const status=[1,2,3].map(i=>states['sensor.energie_balans_fase_'+i+'_status']?.attributes).find(a=>a?.p1_fase==='L'+n);
  const w=power(status?.laadpaalmeter_fase);
  return w===null||w<0?null:w;
}); const evTotal=power(states['sensor.energie_balans_softwareversie']?.attributes?.laadpaalmeter); const evPower=evTotal!==null&&evTotal>=0?evTotal:total(evph);
const home=siteLoad===null||knownHeatLoads===null||evPower===null?null:siteLoad-knownHeatLoads-evPower;
const homeValid=home!==null&&home>=-limit; const load=homeValid?Math.max(0,home):null;
const homeLabel=estimated?'Schatting · ontbrekende accumetingen inbegrepen':'Exclusief verwarming, accu’s en laadpaal';
const homeKW=(estimated&&load!==null?'≈ ':'')+kw(load);
const hpMode=wpTotal===null?'Onbekend':isWW?'Tapwaterbedrijf':isCV?'CV / ruimtebedrijf':wpTotal>limit?'Actief · modus onbekend':'Stand-by';
const boilerMode=shared?(isWW?'Via warmtepomp · tapwater':isCV?'Geen tapwaterbedrijf':'Modus onbekend'):boilerPower===null?'Onbekend':boilerPower>limit?'Verwarmen':'Stand-by';
const heatTotal=knownHeatLoads;
const warnings=[];
if(pv===null)warnings.push('PV-totaal ontbreekt: controleer L1, L2 en L3.');
if(pv!==null&&pv< -limit)warnings.push('PV meet netto afname; controleer de meetrichting bij productie overdag.');
if(grid===null)warnings.push('P1: actueel afname- en/of terugleververmogen ontbreekt.');
if(bp===null)warnings.push('Een of meer accumeters ontbreken. Overige woning bevat dan ook het onbekende netto accuvermogen; dit is geen exacte woningmeting.');
if(wpTotal===null)warnings.push('Daikin elektrisch vermogen ontbreekt of is niet beschikbaar.');
if(shared&&wpTotal!==null&&!isWW&&!isCV&&Math.abs(wpTotal)>limit)warnings.push('WP-verbruik is bekend, maar CV/tapwatermodus niet herkend; geen aparte boilertoerekening.');
if(bat.some(b=>b.soc===null))warnings.push('SOC ontbreekt bij '+bat.filter(b=>b.soc===null).map(b=>b.naam).join(', ')+'. Vul zo nodig de SOC-entiteit in.');
if(home!==null&&!homeValid)warnings.push('Energiebalans is negatief: controleer meetrichtingen of de warmtepomp/boiler-sensoren.');
const svg=(body,view='0 0 160 110')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" ${view==='0 0 500 112'?'preserveAspectRatio="none"':''} aria-hidden="true">${body}</svg>`;
const skyArt=pv===null?'':pv<=0?`<path d="M132 8a19 19 0 1 0 6 30 18 18 0 0 1-6-30Z" fill="#dde7f4" stroke="#f7fbff" stroke-width="1"/>`:pv>700?`<circle cx="121" cy="24" r="26" fill="url(#sunhalo)"/><circle cx="121" cy="24" r="11" fill="#ffd775"/><g stroke="#ffd775" stroke-width="2" stroke-linecap="round"><path d="M121 5v5m0 28v5m-19-19h5m28 0h5m-32-13 4 4m19 19 4 4m0-27-4 4m-19 19-4 4"/></g>`:`<g fill="#d5e0ea" stroke="#f4f8fc" stroke-width="1.2"><path d="M91 28a9 9 0 0 1 8-9 13 13 0 0 1 25-2 10 10 0 1 1 5 19H99a8 8 0 0 1-8-8Z"/></g>`;
const windowColor=states['light.woonkamer_woonkamer']?.state==='on'?'#ffd887':'#455c75';
const solarArt=svg(`<defs><linearGradient id="pvface" x2="1" y2="1"><stop stop-color="#3687bc"/><stop offset="1" stop-color="#102c58"/></linearGradient><radialGradient id="sunhalo"><stop stop-color="#ffd775" stop-opacity=".6"/><stop offset="1" stop-color="#ffd775" stop-opacity="0"/></radialGradient></defs><ellipse cx="79" cy="97" rx="68" ry="8" fill="#000" opacity=".28"/>${skyArt}<path d="M54 72v20l-16 7h66l-14-7V60" fill="#485b71" stroke="#8497af"/><path d="M14 69 44 31 144 47 114 87 14 75Z" fill="#536d8c"/><path d="M14 69 44 31 144 47 114 81Z" fill="url(#pvface)" stroke="#a8d7f0" stroke-width="1.5"/><g fill="none" stroke="#8ac4e7" stroke-width=".8" opacity=".8"><path d="M24 56 124 72M34 44 134 59M39 73 69 35M64 76 94 39M89 79 119 43"/></g><path d="M114 81 144 47v6l-30 34z" fill="#20354f"/>`);
const houseArt=svg(`<defs><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#e1e9ed"/><stop offset="1" stop-color="#8b9db2"/></linearGradient><linearGradient id="roof" x2="1" y2="1"><stop stop-color="#607d9f"/><stop offset="1" stop-color="#253c55"/></linearGradient></defs><ellipse cx="82" cy="98" rx="65" ry="8" fill="#000" opacity=".3"/><path d="M23 51 84 67v29L23 80Z" fill="url(#wall)"/><path d="M84 67 136 40v40L84 96Z" fill="#667e97"/><path d="M17 51 48 15 104 33 84 70Z" fill="url(#roof)" stroke="#829cb6"/><path d="M48 15 104 10 143 39 84 70 104 33Z" fill="#30475f" stroke="#829cb6"/><path d="M35 59 51 63v14l-16-4Z" fill="${windowColor}"/><path d="M59 66 73 70v23l-14-4Z" fill="#455c75"/><path d="M95 66 109 59v16l-14 7Zm20-10 13-7v16l-13 7Z" fill="${windowColor}"/>`);
const gridArt=svg(`<ellipse cx="80" cy="99" rx="54" ry="7" fill="#000" opacity=".3"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M58 97 73 18 82 8 95 18 111 97M70 32h28M65 51h38M61 73h46M73 18l25 14-33 19 42 22-49 24m37-79L70 32l33 19-42 22 50 24" stroke="#566e8c" stroke-width="4"/><path d="M48 28h69l-19 9H69Zm-8 22h85l-22 10H65Z" stroke="#a5bad1" stroke-width="3"/><path d="M48 28v9m69-9v9M40 50v9m85-9v9" stroke="#f2c579" stroke-width="2"/><path d="M55 97 70 18 79 8M58 73h46M62 51h39" stroke="#c2d3e2" stroke-width="1.5"/></g>`);

const heatpumpArt=svg(`<defs><linearGradient id="hpbody" x2="1" y2="1"><stop stop-color="#cfd9e3"/><stop offset="1" stop-color="#71879b"/></linearGradient><linearGradient id="hpface" x2="1" y2="1"><stop stop-color="#11283a"/><stop offset="1" stop-color="#203d55"/></linearGradient></defs><ellipse cx="80" cy="100" rx="58" ry="8" fill="#000" opacity=".3"/><rect x="28" y="18" width="104" height="76" rx="10" fill="url(#hpbody)" stroke="#c8d4df"/><rect x="38" y="28" width="84" height="56" rx="8" fill="url(#hpface)" stroke="#6f8ca5"/><circle cx="66" cy="56" r="17" fill="none" stroke="#8fb2ca" stroke-width="3"/><path d="M66 39v34M49 56h34M54 44l24 24M78 44 54 68" stroke="#8fb2ca" stroke-width="1.8" opacity=".65"/><rect x="98" y="40" width="13" height="8" rx="2" fill="#59e1c0"/><rect x="98" y="54" width="16" height="8" rx="2" fill="#f3cf75"/><rect x="98" y="68" width="10" height="8" rx="2" fill="#71bdfb"/><path d="M44 94h72" stroke="#3f566d" stroke-width="4"/><path d="M44 16h72" stroke="#f9fcff" stroke-opacity=".5"/>`);
const boilerArt=svg(`<defs><linearGradient id="bbody" x2="1" y2="1"><stop stop-color="#dbe4ea"/><stop offset="1" stop-color="#7e95a9"/></linearGradient><linearGradient id="bglow" x2="0" y2="1"><stop stop-color="#ffcf73" stop-opacity=".8"/><stop offset="1" stop-color="#ff8a5f" stop-opacity=".15"/></linearGradient></defs><ellipse cx="80" cy="101" rx="52" ry="8" fill="#000" opacity=".3"/><rect x="44" y="12" width="72" height="84" rx="26" fill="url(#bbody)" stroke="#d4dee6"/><rect x="54" y="25" width="52" height="50" rx="18" fill="#102131" stroke="#6f879d"/><rect x="54" y="53" width="52" height="22" rx="0" fill="url(#bglow)"/><circle cx="80" cy="83" r="5" fill="#59e1c0"/><path d="M40 32h8m-8 18h8m-8 18h8M112 32h8m-8 18h8m-8 18h8" stroke="#8199ac" stroke-width="3" stroke-linecap="round"/>`);
const batteryArt=b=>{const i=b.i, known=b.soc!==null, f=known?b.soc:0, c=b.color, fill=f<15?'#ff8b79':'#39e5bc';
const cells=Array.from({length:10},(_,k)=>{let y=118-k*8.6;let fraction=known?Math.min(1,Math.max(0,f/10-k)):0;return `<g><path d="M43 ${y}l12 -5h63l-12 5z" fill="${fraction>0?fill:'#3c5166'}" opacity=".55"/><rect x="43" y="${y}" width="63" height="8" rx="1.7" fill="#182c40" stroke="#526a80" stroke-width=".45"/>${fraction>0?`<rect x="43" y="${y}" width="${63*fraction}" height="8" rx="1.7" fill="url(#cell${i})"/>`:''}<path d="M106 ${y}l12 -5v8l-12 5z" fill="${fraction>0?fill:'#24394e'}" opacity=".52"/></g>`}).join('');
return svg(`<defs><linearGradient id="metal${i}" x2="1" y2="1"><stop stop-color="#f3f6f7"/><stop offset=".3" stop-color="#b9c9d6"/><stop offset="1" stop-color="#64778b"/></linearGradient><linearGradient id="side${i}" x2="1" y2="1"><stop stop-color="#7e95aa"/><stop offset="1" stop-color="#263e54"/></linearGradient><linearGradient id="cell${i}" x2="0" y2="1"><stop stop-color="${fill}"/><stop offset="1" stop-color="${fill}" stop-opacity=".32"/></linearGradient><linearGradient id="glass${i}" x2="1" y2="1"><stop stop-color="#b4e8ff" stop-opacity=".16"/><stop offset=".5" stop-color="#b4e8ff" stop-opacity="0"/></linearGradient></defs><ellipse cx="98" cy="155" rx="80" ry="10" fill="#000" opacity=".55"/><path d="M18 146l29 -13h115l-27 21H32z" fill="#243a4b" stroke="#53718a"/><path d="M18 146v6l14 9h103l27-7v-8l-27 8H32z" fill="#0a1724"/><path d="M29 30l28-17h92l14 12v105l-29 17H41l-12-9z" fill="url(#side${i})" stroke="#a1b5c3"/><path d="M29 30l28-17h92l14 12-29 16H41z" fill="#d9e3eb"/><rect x="29" y="30" width="106" height="117" rx="9" fill="url(#metal${i})" stroke="#d5e1e9"/><rect x="36" y="37" width="92" height="94" rx="5" fill="#0b1c2b" stroke="#7990a3"/>${cells}<rect x="36" y="37" width="92" height="94" rx="5" fill="url(#glass${i})"/>${known?'':`<text x="82" y="86" text-anchor="middle" font-size="9" fill="#c6d9e7">SOC ONBEKEND</text>`}<text x="42" y="141" font-size="5.5" font-weight="bold" letter-spacing="1" fill="#31485a">MARSTEK / VENUS</text><circle cx="122" cy="139" r="3" fill="${c}"/><path d="M145 48l10-6m-10 12 10-6m-10 12 10-6m-10 67 10-6m-10 12 10-6" stroke="#182b3c" stroke-width="2"/><path d="M49 22h66l8 5H42z" fill="#9cabb7"/>`,'0 0 180 170');};
const colorGrid=grid===null?'#8293a8':grid>limit?'#ffb65e':grid< -limit?'#67bfff':'#8293a8';
// Positive branch value injects energy into the bus. Negative draws from it.
const branches=[{x:60,y:120,p:hpPower===null?null:-hpPower,c:'#71bdfb'},{x:100,y:0,p:pv,c:'#f3cf75'},{x:180,y:120,p:boilerPower===null?null:-boilerPower,c:'#ffb65e'},{x:300,y:0,p:load===null?null:-load,c:'#d5e6f4',estimate:estimated},...bat.map((b,i)=>({x:300+i*120,y:120,p:b.p===null?null:-b.p,c:b.color})),{x:500,y:0,p:grid,c:colorGrid}];
const track=(x1,y1,x2,y2,p,c,estimate=false)=>{const active=p!==null&&Math.abs(p)>limit;const a=p<0?[x2,y2,x1,y1]:[x1,y1,x2,y2];const d=`M${a[0]} ${a[1]}L${a[2]} ${a[3]}`;return `<path d="${d}" stroke="#273b50" stroke-width="8" fill="none"/><path d="${d}" stroke="${p===null?'#526579':active?c:'#67839c'}" stroke-width="1.5" fill="none" ${p===null||estimate?'stroke-dasharray="3 4"':''}/>${active?`<path class="moving" d="${d}" stroke="${c}" stroke-width="3" stroke-dasharray="5 13" stroke-linecap="round" fill="none" opacity="${estimate?.65:1}"/><path d="M-5 -4 L1 0 L-5 4" transform="translate(${(a[0]+a[2])/2} ${(a[1]+a[3])/2}) rotate(${Math.atan2(a[3]-a[1],a[2]-a[0])*180/Math.PI})" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`:''}`;};
const nodes=[...new Set(branches.map(b=>b.x))].sort((a,b)=>a-b);
// Horizontal current is the signed cumulative injection from the left.
// Do not infer bus flows when any branch is unmeasured.
const busKnown=branches.every(b=>b.p!==null&&!b.estimate);
const horizontal=nodes.slice(0,-1).map((x,i)=>track(x,60,nodes[i+1],60,busKnown?branches.filter(b=>b.x<=x).reduce((a,b)=>a+b.p,0):null,'#8bd9ed')).join('');
const flow=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">${horizontal}${branches.map(b=>track(b.x,b.y,b.x,60,b.p,b.c,b.estimate)).join('')}${nodes.map(x=>`<circle cx="${x}" cy="60" r="2" fill="#7894ab"/>`).join('')}</svg>`;
const tariff=st(cfg.p1.tarief); const tariffText=tariff&&!['unknown','unavailable'].includes(tariff.state)?esc(tariff.state):'—';

const pct=n=>n===null?'—':fmt(n,1)+'%';
const kwh=n=>n===null?'— kWh':fmt(n,2)+' kWh';
const reading=(id,unit)=>{let n=num(id);if(n===null)return null;let u=String(st(id).attributes.unit_of_measurement||'');if(unit==='kWh'&&u==='Wh')return n/1000;return u.toLowerCase()===unit.toLowerCase()?n:null;};
const day=(id)=>reading(id,'kWh');
const fresh=id=>{let s=st(id);if(!s||!s.last_updated)return '—';let n=(Date.now()-Date.parse(s.last_updated))/1000;if(!Number.isFinite(n))return '—';return n<60?Math.max(0,Math.floor(n))+' s geleden':Math.floor(n/60)+' min geleden';};
const duration=h=>{if(h===null||!Number.isFinite(h)||h<0)return '—';let m=Math.round(h*60);return Math.floor(m/60)+' u '+String(m%60).padStart(2,'0')+' min';};
const row=(l,v)=>`<div class="meterrow"><span>${l}</span><b>${v}</b></div>`;
const measure=(id,unit,d=1)=>fmt(reading(id,unit),d)+' '+unit;
const available=bat.filter(b=>b.p!==null).length;
const charging=bat.filter(b=>b.p!==null&&b.p>limit).length;
const discharging=bat.filter(b=>b.p!==null&&b.p< -limit).length;
const idle=bat.filter(b=>b.p!==null&&Math.abs(b.p)<=limit).length;
const free=stored===null?null:capacity-stored;
const rating=bat.reduce((a,b)=>a+b.max_vermogen_w,0);
const mixed=charging>0&&discharging>0;
const netMode=grid===null?'Netmeting ontbreekt':grid>limit?'Net levert energie':grid< -limit?'Teruglevering actief':'Net vrijwel in balans';
const systemMode=bp===null?'Meetdata onvolledig':mixed?'Gemengd bedrijf':charging?'Accu’s laden':discharging?'Accu’s ontladen':'Accu’s in rust';
const pvPositive=pv===null?null:Math.max(0,pv); const pvIdle=pv===null?null:Math.max(0,-pv);
const flowValid=pvPositive!==null&&load!==null&&ch!==null&&dis!==null&&gridIn!==null&&gridOut!==null;
const sourceTotal=flowValid?pvPositive+dis+gridIn:null;
const sinkTotal=flowValid?load+ch+gridOut+pvIdle+knownHeatLoads+evPower:null;
const share=(n,t)=>n===null||t===null||t<=limit?null:100*n/t;
const section=(n,name,sub)=>`<div class="sectionhead"><span><em>${n}</em> ${name}</span><small>${sub}</small></div>`;
const metric=(label,v,desc,c)=>`<div class="metric" style="--accent:${c}"><div class="eyebrow">${label}</div><div class="mvalue">${v}</div><div class="detail">${desc}</div></div>`;
const tile=(label,value,detail,art,color)=>`<section class="tile source" style="--accent:${color}"><div class="eyebrow">${label}</div><div class="art">${art}</div><div class="value">${value}</div><div class="detail">${detail}</div></section>`;
const equipment=(label,value,detail,art,color,rows='')=>`<section class="tile equip" style="--accent:${color}"><div class="eyebrow">${label}</div><div class="art">${art}</div><div class="value">${value}</div><div class="detail">${detail}</div>${rows?`<div class="data" style="margin-top:10px">${rows}</div>`:''}</section>`;
const battery=b=>{const p=b.p;const fraction=p===null?null:Math.abs(p)/b.max_vermogen_w*100;const eta=p===null||Math.abs(p)<=limit||b.energy===null?null:(p>0?b.capaciteit_kwh-b.energy:b.energy)/(Math.abs(p)/1000);let temp=b.t===null?'—':fmt(b.t,1)+' '+esc(st(b.tempid)?.attributes.unit_of_measurement||'°C');return `<section class="battery" style="--accent:${b.color}"><div class="bathead"><div><div class="eyebrow">OPSLAGMODULE 0${b.i+1}</div><div class="batname">${esc(b.naam)}</div></div><div class="status"><i style="background:${b.color}"></i>${b.mode}</div></div><div class="batvisual"><div class="batteryart ${p!==null&&Math.abs(p)>limit?'energized':''}">${batteryArt(b)}</div><div class="batnumbers"><span class="eyebrow">LAADNIVEAU</span><strong>${b.soc===null?'—':fmt(b.soc)}<small>%</small></strong><div class="detail">${kwh(b.energy)} opgeslagen</div><div class="bpower">${watts(p)}</div><div class="detail">${p===null?'Geen vermogensmeting':p>limit?'Naar de accu':p< -limit?'Uit de accu':'Stand-byverbruik'}</div></div></div><div class="gaugecaption"><span>Omvormerbelasting</span><b>${pct(fraction)}</b></div><div class="segments">${Array.from({length:20},(_,i)=>`<i style="background:${fraction!==null&&fraction>i*5?'var(--accent)':'#25384b'};opacity:${fraction!==null&&fraction>i*5?'.9':'.65'}"></i>`).join('')}</div><div class="specgrid"><div><span>Vrije opslag</span><b>${kwh(b.energy===null?null:b.capaciteit_kwh-b.energy)}</b></div><div><span>${p!==null&&p>limit?'Tot 100%':p!==null&&p< -limit?'Tot 0%':'Resterende tijd'} · indicatie</span><b>${duration(eta)}</b></div><div><span>AC-stroom</span><b>${fmt(b.ac,2)} A</b></div><div><span>Accutemperatuur</span><b>${temp}</b></div></div><div class="tech"><div class="techlabel">TECHNISCHE GEGEVENS</div>${row('Nominale capaciteit',kwh(b.capaciteit_kwh))}${row('Nominaal AC-vermogen',watts(b.max_vermogen_w))}${row('AC-spanning',measure(b.spanning,'V'))}${row('Frequentie',measure(b.frequentie,'Hz',2))}${row('Afgenomen totaal',kwh(day(b.afgenomen_totaal)))}${row('Teruggeleverd totaal',kwh(day(b.teruggeleverd_totaal)))}${row('DC-spanning',measure(b.dc_spanning,'V'))}${row('DC-stroom',measure(b.dc_stroom,'A',2))}${row('Omvormerstatus',esc(st(b.omvormer_status)?.state||'—'))}${row('Batterijvermogen',fmt(num(b.batterijvermogen),1)+' W')}${row('Marstek AC-vermogen',fmt(num(b.ac_vermogen),1)+' W')}${row('Conversierendement',measure(b.rendement,'%',1))}${row('Cycli',fmt(num(b.cycli)))}${row('Geladen vandaag',kwh(day(b.geladen_vandaag)))}${row('Ontladen vandaag',kwh(day(b.ontladen_vandaag)))}${row('Fase',b.fase?esc(b.fase):'Niet ingesteld')}</div><div class="batteryfoot"><span>Meter: ${p===null?'onbekend':'beschikbaar'}</span><span>Modbus: ${num(b.ac_stroom)===null?'onbekend':'beschikbaar'}</span></div></section>`;};
const flowShare=(label,n,t,c)=>`<div class="flowshare"><span><i style="background:${c}"></i>${label}</span><b>${kw(n)}</b><small>${pct(share(n,t))}</small></div>`;
const pvDays=day(cfg.zonnepanelen.opwek_vandaag), importDay=day(cfg.p1.afname_vandaag), exportDay=day(cfg.p1.teruglevering_vandaag), chargedDay=total(bat.map(b=>day(b.geladen_vandaag))), dischargedDay=total(bat.map(b=>day(b.ontladen_vandaag)));
const phaseCard=i=>{let f=cfg.p1.fasen[i], a=power(f.afname), e=power(f.teruglevering), net=a===null||e===null?null:a-e, amp=reading(f.stroom,'A'), voltage=reading(f.spanning,'V');return `<section class="phasecard"><div class="phasehead"><b>L${i+1}</b><span>FASE ${i+1}</span></div><div class="phasevalue">${kw(pvph[i])}<small>PV-productie</small></div>${row('PV-spanning',measure(cfg.zonnepanelen.spanningen[i],'V'))}${row('PV-stroom',measure(cfg.zonnepanelen.stromen[i],'A',2))}${row('Netto netvermogen',net===null?'—':kw(Math.abs(net))+' '+(net>limit?'afname':net< -limit?'terug':'balans'))}${row('Netspanning',fmt(voltage,1)+' V')}${row('Netstroom',fmt(amp,2)+' A')}${cfg.nominaal_aansluiting_a&&amp!==null?row('Belasting aansluiting',pct(100*amp/cfg.nominaal_aansluiting_a)):''}</section>`;};
const diag=(label,id,isValid)=>`<div class="diag"><i style="background:${isValid?'#39e5bc':'#ffb65e'}"></i><div><b>${label}</b><small>${isValid?'Beschikbaar':'Geen geldige data'} · ${fresh(id)}</small></div></div>`;
const date=new Date().toLocaleString('nl-NL',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
return `<div class="energy control compact-header"><header><div><div class="kicker">ENERGY MANAGEMENT SYSTEM <span> / V3.1.13</span></div><div class="heading">Energie<span>centrale</span></div><div class="subtitle">MARSTEK VENUS E · 3 MODULES · ZONNE-ENERGIE · P1</div></div><div class="headright"><div class="live"><i style="background:${available===3&&pv!==null&&grid!==null?'#39e5bc':'#ffb65e'}"></i>${available===3&&pv!==null&&grid!==null?'METERS BESCHIKBAAR':'METINGEN ONVOLLEDIG'}</div><div class="detail">${esc(date)}</div></div></header>
</div>`;

}

export function technical(states,hass){
const variables={"rustgrens_w": 20, "accus": [{"naam": "Accu 1", "naam_sensor": "sensor.energie_balans_fase_1_accunaam", "ac_stroom": "sensor.energie_balans_fase_1_ac_current", "handmatig_laden": "number.energie_balans_fase_1_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_1_manual_discharge_power", "register_laden": "number.energie_balans_fase_1_set_charge_power", "register_ontladen": "number.energie_balans_fase_1_set_discharge_power", "meter": "sensor.energie_balans_fase_1_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_1_battery_soc", "temperatuur": "sensor.energie_balans_fase_1_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_1_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_1_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_1_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_1_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_1_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_1_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_1_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_1_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_1_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_1_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_1_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_1_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_1_inverter_state", "rendement": "sensor.energie_balans_fase_1_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_1_battery_power", "ac_vermogen": "sensor.energie_balans_fase_1_ac_power"}, {"naam": "Accu 2", "naam_sensor": "sensor.energie_balans_fase_2_accunaam", "ac_stroom": "sensor.energie_balans_fase_2_ac_current", "handmatig_laden": "number.energie_balans_fase_2_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_2_manual_discharge_power", "register_laden": "number.energie_balans_fase_2_set_charge_power", "register_ontladen": "number.energie_balans_fase_2_set_discharge_power", "meter": "sensor.energie_balans_fase_2_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_2_battery_soc", "temperatuur": "sensor.energie_balans_fase_2_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_2_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_2_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_2_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_2_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_2_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_2_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_2_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_2_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_2_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_2_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_2_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_2_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_2_inverter_state", "rendement": "sensor.energie_balans_fase_2_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_2_battery_power", "ac_vermogen": "sensor.energie_balans_fase_2_ac_power"}, {"naam": "Accu 3", "naam_sensor": "sensor.energie_balans_fase_3_accunaam", "ac_stroom": "sensor.energie_balans_fase_3_ac_current", "handmatig_laden": "number.energie_balans_fase_3_manual_charge_power", "handmatig_ontladen": "number.energie_balans_fase_3_manual_discharge_power", "register_laden": "number.energie_balans_fase_3_set_charge_power", "register_ontladen": "number.energie_balans_fase_3_set_discharge_power", "meter": "sensor.energie_balans_fase_3_meter_actief_vermogen", "soc": "sensor.energie_balans_fase_3_battery_soc", "temperatuur": "sensor.energie_balans_fase_3_internal_temperature", "capaciteit_kwh": 5.12, "teken_laden": 1, "max_vermogen_w": 2500, "spanning": "sensor.energie_balans_fase_3_meter_spanning", "dc_spanning": "sensor.energie_balans_fase_3_battery_voltage", "dc_stroom": "sensor.energie_balans_fase_3_battery_current", "gezondheid": null, "cycli": "sensor.energie_balans_fase_3_battery_cycle_count", "geladen_vandaag": "sensor.energiecentrale_accu_3_geladen_dag", "ontladen_vandaag": "sensor.energiecentrale_accu_3_ontladen_dag", "fase": null, "meter_stroom": "sensor.energie_balans_fase_3_meter_stroom", "afgenomen_totaal": "sensor.energie_balans_fase_3_meter_afgenomen_energie", "teruggeleverd_totaal": "sensor.energie_balans_fase_3_meter_teruggeleverde_energie", "frequentie": "sensor.energie_balans_fase_3_meter_frequentie", "opgeslagen": "sensor.energie_balans_fase_3_stored_energy", "capaciteit_sensor": "sensor.energie_balans_fase_3_battery_total_energy", "omvormer_status": "sensor.energie_balans_fase_3_inverter_state", "rendement": "sensor.energie_balans_fase_3_conversion_efficiency", "batterijvermogen": "sensor.energie_balans_fase_3_battery_power", "ac_vermogen": "sensor.energie_balans_fase_3_ac_power"}], "p1": {"afname": "sensor.esp32_p1_meter_actueel_afgenomen_vermogen", "teruglevering": "sensor.esp32_p1_meter_actueel_teruggeleverd_vermogen", "tarief": "sensor.esp32_p1_meter_actief_tarief", "fasen": [{"afname": "sensor.esp32_p1_meter_afname_l1", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l1", "spanning": "sensor.esp32_p1_meter_spanning_l1", "stroom": "sensor.esp32_p1_meter_stroom_l1"}, {"afname": "sensor.esp32_p1_meter_afname_l2", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l2", "spanning": "sensor.esp32_p1_meter_spanning_l2", "stroom": "sensor.esp32_p1_meter_stroom_l2"}, {"afname": "sensor.esp32_p1_meter_afname_l3", "teruglevering": "sensor.esp32_p1_meter_teruglevering_l3", "spanning": "sensor.esp32_p1_meter_spanning_l3", "stroom": "sensor.esp32_p1_meter_stroom_l3"}], "afname_vandaag": null, "teruglevering_vandaag": null}, "zonnepanelen": {"teken_opwek": 1, "fasen": ["sensor.elektrameter_zonnepanelen_actief_vermogen_l1", "sensor.elektrameter_zonnepanelen_actief_vermogen_l2", "sensor.elektrameter_zonnepanelen_actief_vermogen_l3"], "opwek_vandaag": "sensor.energiecentrale_pv_opwek_dag", "spanningen": ["sensor.elektrameter_zonnepanelen_spanning_l1", "sensor.elektrameter_zonnepanelen_spanning_l2", "sensor.elektrameter_zonnepanelen_spanning_l3"], "stromen": ["sensor.elektrameter_zonnepanelen_stroom_l1", "sensor.elektrameter_zonnepanelen_stroom_l2", "sensor.elektrameter_zonnepanelen_stroom_l3"], "totaal": "sensor.elektrameter_zonnepanelen_actief_vermogen", "afgenomen_totaal": "sensor.elektrameter_zonnepanelen_afgenomen_energie", "teruggeleverd_totaal": "sensor.elektrameter_zonnepanelen_teruggeleverde_energie"}, "warmtepomp": {"vermogen": "sensor.daikin_altherma_4_opgenomen_vermogen", "thermisch_vermogen": "sensor.daikin_altherma_4_thermisch_vermogen_warmtepomp", "cop": null, "modus": "sensor.daikin_altherma_4_actuele_bedrijfsstatus", "aanvoer": null, "retour": null, "buiten": null, "bron": null}, "boiler": {"vermogen": null, "temperatuur_boven": "sensor.warmtepomp_regeling_pt1000_1", "temperatuur_midden": "sensor.daikin_altherma_4_boilertemperatuur", "temperatuur_onder": null, "setpoint": null, "modus": "sensor.daikin_altherma_4_actuele_bedrijfsstatus", "bron": null}, "nominaal_aansluiting_a": null};

const cfg = JSON.parse(JSON.stringify(variables));
// Discover P1 phase sensors only when the name, phase and unit match uniquely.
const p1find=(phase,kind)=>{const unit=kind==='spanning'?['v']:kind==='stroom'?['a']:['w','kw'];const words={spanning:/spanning|voltage/,stroom:/stroom|current/,afname:/afgenomen|afname|import|consumption/,teruglevering:/teruggeleverd|teruglevering|export|production/};const matches=Object.keys(states).filter(id=>id.startsWith('sensor.esp32_p1_meter_')&&new RegExp('(?:^|_)l'+phase+'(?:_|$)').test(id)&&words[kind].test(id)&&unit.includes(String(states[id].attributes.unit_of_measurement||'').toLowerCase()));return matches.length===1?matches[0]:null;};
cfg.p1.fasen.forEach((f,i)=>{for(const kind of ['afname','teruglevering','spanning','stroom']) if(!f[kind])f[kind]=p1find(i+1,kind);});
const resolve = id => { if(!id)return null; const valid=k=>states[k]&&!['unknown','unavailable',''].includes(String(states[k].state)); if(valid(id))return id; const prefixes=['elektrameter_zonnepanelen','thuisaccu_1','thuisaccu_2','thuisaccu_3']; const prefix=prefixes.find(p=>id.startsWith('sensor.'+p+'_')); if(!prefix)return states[id]?id:null; const base='sensor.'+prefix+'_'; const field=id.slice(base.length); const candidates=[id,base+'elektrameter_'+field,base+prefix+'_'+field]; const keys=Object.keys(states).filter(k=>valid(k)&&candidates.some(c=>k===c||(k.startsWith(c+'_')&&/^\d+$/.test(k.slice(c.length+1))))); return keys.length===1?keys[0]:states[id]?id:null; };
const st = id => {const k=resolve(id);return k?states[k]:undefined;};
const num = id => { const s = st(id); if (!s || String(s.state).trim() === '' || !Number.isFinite(Number(s.state))) return null; return Number(s.state); };
const power = id => { const n = num(id); if(n === null) return null; const u = String(st(id).attributes.unit_of_measurement || '').toLowerCase(); return u === 'kw' ? n*1000 : u === 'w' ? n : null; };
const fmt = (n,d=0) => n === null ? '—' : n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
const kw = n => n === null ? '— kW' : fmt(n/1000,3)+' kW';
const watts = n => n === null ? '— W' : fmt(Math.abs(n))+' W';
const total = a => a.every(x=>x!==null) ? a.reduce((x,y)=>x+y,0) : null;
const mul = (a,b) => a===null?null:a*b;
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const limit = Number(cfg.rustgrens_w);
const pick = (explicit, anchor, type) => {
  if(explicit) return explicit;
  const match=anchor.match(/^(.*)_ac_stroom(_\d+)?$/); if(!match) return null;
  const [_,prefix,suffix=''] = match;
  const names = type==='soc' ? ['battery_soc','battery_state_of_charge','soc','batterij_soc','accu_soc','batterij_laadstatus','batterij_laadniveau','laadniveau','laadstatus','state_of_charge','batterij_lading','accu_laadniveau','batterij_percentage','accu_percentage','batterij_capaciteit','batterij_laadpercentage','accu_laadpercentage'] : ['battery_temperature','battery_temp','batterij_temperatuur','accu_temperatuur','temperatuur_batterij'];
  const valid = id => { const s=st(id); if(!s) return false; const unit=s.attributes.unit_of_measurement; return type==='soc'?unit==='%': ['°C','°F'].includes(unit); };
  for(const name of names){const id=prefix+'_'+name+suffix; if(valid(id)) return id;}
  const re=type==='soc'? /(?:\bsoc\b|state.of.charge|laadniveau|laadpercentage|laadstatus|charge.level|battery.level|batterij.lading)/i : /(?:battery|batterij|accu).*(?:temp|temperatuur)|(?:temp|temperatuur).*(?:battery|batterij|accu)/i;
  const candidates=Object.keys(states).filter(id=>id.startsWith(prefix+'_') && (suffix?id.endsWith(suffix):!/_\d+$/.test(id)) && valid(id)).filter(id=>{const s=st(id);const name=id.slice(prefix.length+1, suffix?-suffix.length:undefined).replace(/_/g,' ');return re.test(name+' '+(s.attributes.friendly_name||'')) && !/(?:min|max|minimum|maximum|target|doel|reserve|limit|grens|drempel|alarm|warning)/i.test(name);});
  return candidates.length===1 ? candidates[0] : null;
};
const bat=cfg.accus.map((b,i)=>{
  const configuredName=st(b.naam_sensor)?.state;
  const naam=configuredName && !['unknown','unavailable'].includes(configuredName) ? configuredName : b.naam;
  const socid=pick(b.soc,b.ac_stroom,'soc'), tempid=b.temperatuur;
  let soc=num(socid); if(soc!==null&&(soc<0||soc>100))soc=null;
  const p=mul(power(b.meter),b.teken_laden); const ac=num(b.meter_stroom) ?? num(b.ac_stroom); const t=num(tempid);
  const forced=st('select.energie_balans_fase_'+(i+1)+'_force_mode')?.state;
  const autoReady=st('binary_sensor.energie_balans_fase_'+(i+1)+'_auto')?.state==='on' && ((forced==='discharge' && num(b.register_ontladen)===0)||(forced==='charge' && num(b.register_laden)===0));
  const mode=p===null?'Onbekend':p>limit?'Laden':p< -limit?'Ontladen':autoReady?'Auto gereed':'Stand-by';
  const color=p===null?'#8293a8':p>limit?'#36dfb0':p< -limit?'#ffb65e':'#8fa6c3';
  const cap=num(b.capaciteit_sensor) ?? b.capaciteit_kwh; const energy=num(b.opgeslagen) ?? (soc===null?null:soc*cap/100); return {...b,naam,fase:st(b.naam_sensor)?.attributes?.p1_fase||null,capaciteit_kwh:cap,i,soc,socid,t,tempid,p,ac,mode,color,energy};
}).sort((a,b)=>a.naam.replace(/ · (?:L[123]|Fase onbekend)$/,'').localeCompare(b.naam.replace(/ · (?:L[123]|Fase onbekend)$/,''),'nl',{numeric:true,sensitivity:'base'})||a.i-b.i);
const pvph=cfg.zonnepanelen.fasen.map((id,i)=>{const mapped="sensor.energie_balans_zonnepanelen_l"+(i+1)+"_vermogen";return mul(power(states[mapped]?mapped:id),cfg.zonnepanelen.teken_opwek);});
const pv=mul(power(cfg.zonnepanelen.totaal),cfg.zonnepanelen.teken_opwek) ?? total(pvph); const gridIn=power(cfg.p1.afname), gridOut=power(cfg.p1.teruglevering);
const grid=gridIn===null||gridOut===null?null:gridIn-gridOut;
const bp=total(bat.map(b=>b.p));
const ch=total(bat.map(b=>b.p===null?null:Math.max(0,b.p)));
const dis=total(bat.map(b=>b.p===null?null:Math.max(0,-b.p)));
const wpTotal=power(cfg.warmtepomp.vermogen);
const modeRaw=String(st(cfg.warmtepomp.modus)?.state||'').toLowerCase().replace(/_/g,' ');
const isWW=/tapwater|sanitair|domestic hot water|\bdhw\b|warm water|\bsww\b|\bww\b|boiler/.test(modeRaw);
const isCV=/ruimteverwarming|space heating|\bcv\b|verwarmen|heating|koelen|cooling/.test(modeRaw)&&!isWW;
const dedicatedBoiler=power(cfg.boiler.vermogen);
const shared= !cfg.boiler.vermogen;
const hpPower=shared&&isWW&&wpTotal!==null?0:wpTotal;
const boilerPower=shared?(wpTotal===null?null:isWW?wpTotal:isCV||Math.abs(wpTotal)<=limit?0:null):dedicatedBoiler;
const stored=total(bat.map(b=>b.energy)); const capacity=bat.reduce((a,b)=>a+b.capaciteit_kwh,0);
const soc=stored===null?null:stored/capacity*100;
const partialBP=bat.reduce((sum,b)=>sum+(b.p??0),0);
const estimated=bp===null;
const siteLoad=pv===null||grid===null?null:pv+grid-partialBP;
const knownHeatLoads=wpTotal===null?null:shared?wpTotal:dedicatedBoiler===null?null:wpTotal+dedicatedBoiler;
const evph=[1,2,3].map(n=>{
  const status=[1,2,3].map(i=>states['sensor.energie_balans_fase_'+i+'_status']?.attributes).find(a=>a?.p1_fase==='L'+n);
  const w=power(status?.laadpaalmeter_fase);
  return w===null||w<0?null:w;
}); const evTotal=power(states['sensor.energie_balans_softwareversie']?.attributes?.laadpaalmeter); const evPower=evTotal!==null&&evTotal>=0?evTotal:total(evph);
const home=siteLoad===null||knownHeatLoads===null||evPower===null?null:siteLoad-knownHeatLoads-evPower;
const homeValid=home!==null&&home>=-limit; const load=homeValid?Math.max(0,home):null;
const homeLabel=estimated?'Schatting · ontbrekende accumetingen inbegrepen':'Exclusief verwarming, accu’s en laadpaal';
const homeKW=(estimated&&load!==null?'≈ ':'')+kw(load);
const hpMode=wpTotal===null?'Onbekend':isWW?'Tapwaterbedrijf':isCV?'CV / ruimtebedrijf':wpTotal>limit?'Actief · modus onbekend':'Stand-by';
const boilerMode=shared?(isWW?'Via warmtepomp · tapwater':isCV?'Geen tapwaterbedrijf':'Modus onbekend'):boilerPower===null?'Onbekend':boilerPower>limit?'Verwarmen':'Stand-by';
const heatTotal=knownHeatLoads;
const warnings=[];
if(pv===null)warnings.push('PV-totaal ontbreekt: controleer L1, L2 en L3.');
if(pv!==null&&pv< -limit)warnings.push('PV meet netto afname; controleer de meetrichting bij productie overdag.');
if(grid===null)warnings.push('P1: actueel afname- en/of terugleververmogen ontbreekt.');
if(bp===null)warnings.push('Een of meer accumeters ontbreken. Overige woning bevat dan ook het onbekende netto accuvermogen; dit is geen exacte woningmeting.');
if(wpTotal===null)warnings.push('Daikin elektrisch vermogen ontbreekt of is niet beschikbaar.');
if(shared&&wpTotal!==null&&!isWW&&!isCV&&Math.abs(wpTotal)>limit)warnings.push('WP-verbruik is bekend, maar CV/tapwatermodus niet herkend; geen aparte boilertoerekening.');
if(bat.some(b=>b.soc===null))warnings.push('SOC ontbreekt bij '+bat.filter(b=>b.soc===null).map(b=>b.naam).join(', ')+'. Vul zo nodig de SOC-entiteit in.');
if(home!==null&&!homeValid)warnings.push('Energiebalans is negatief: controleer meetrichtingen of de warmtepomp/boiler-sensoren.');
const svg=(body,view='0 0 160 110')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" ${view==='0 0 500 112'?'preserveAspectRatio="none"':''} aria-hidden="true">${body}</svg>`;
const skyArt=pv===null?'':pv<=0?`<path d="M132 8a19 19 0 1 0 6 30 18 18 0 0 1-6-30Z" fill="#dde7f4" stroke="#f7fbff" stroke-width="1"/>`:pv>700?`<circle cx="121" cy="24" r="26" fill="url(#sunhalo)"/><circle cx="121" cy="24" r="11" fill="#ffd775"/><g stroke="#ffd775" stroke-width="2" stroke-linecap="round"><path d="M121 5v5m0 28v5m-19-19h5m28 0h5m-32-13 4 4m19 19 4 4m0-27-4 4m-19 19-4 4"/></g>`:`<g fill="#d5e0ea" stroke="#f4f8fc" stroke-width="1.2"><path d="M91 28a9 9 0 0 1 8-9 13 13 0 0 1 25-2 10 10 0 1 1 5 19H99a8 8 0 0 1-8-8Z"/></g>`;
const windowColor=states['light.woonkamer_woonkamer']?.state==='on'?'#ffd887':'#455c75';
const solarArt=svg(`<defs><linearGradient id="pvface" x2="1" y2="1"><stop stop-color="#3687bc"/><stop offset="1" stop-color="#102c58"/></linearGradient><radialGradient id="sunhalo"><stop stop-color="#ffd775" stop-opacity=".6"/><stop offset="1" stop-color="#ffd775" stop-opacity="0"/></radialGradient></defs><ellipse cx="79" cy="97" rx="68" ry="8" fill="#000" opacity=".28"/>${skyArt}<path d="M54 72v20l-16 7h66l-14-7V60" fill="#485b71" stroke="#8497af"/><path d="M14 69 44 31 144 47 114 87 14 75Z" fill="#536d8c"/><path d="M14 69 44 31 144 47 114 81Z" fill="url(#pvface)" stroke="#a8d7f0" stroke-width="1.5"/><g fill="none" stroke="#8ac4e7" stroke-width=".8" opacity=".8"><path d="M24 56 124 72M34 44 134 59M39 73 69 35M64 76 94 39M89 79 119 43"/></g><path d="M114 81 144 47v6l-30 34z" fill="#20354f"/>`);
const houseArt=svg(`<defs><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#e1e9ed"/><stop offset="1" stop-color="#8b9db2"/></linearGradient><linearGradient id="roof" x2="1" y2="1"><stop stop-color="#607d9f"/><stop offset="1" stop-color="#253c55"/></linearGradient></defs><ellipse cx="82" cy="98" rx="65" ry="8" fill="#000" opacity=".3"/><path d="M23 51 84 67v29L23 80Z" fill="url(#wall)"/><path d="M84 67 136 40v40L84 96Z" fill="#667e97"/><path d="M17 51 48 15 104 33 84 70Z" fill="url(#roof)" stroke="#829cb6"/><path d="M48 15 104 10 143 39 84 70 104 33Z" fill="#30475f" stroke="#829cb6"/><path d="M35 59 51 63v14l-16-4Z" fill="${windowColor}"/><path d="M59 66 73 70v23l-14-4Z" fill="#455c75"/><path d="M95 66 109 59v16l-14 7Zm20-10 13-7v16l-13 7Z" fill="${windowColor}"/>`);
const gridArt=svg(`<ellipse cx="80" cy="99" rx="54" ry="7" fill="#000" opacity=".3"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M58 97 73 18 82 8 95 18 111 97M70 32h28M65 51h38M61 73h46M73 18l25 14-33 19 42 22-49 24m37-79L70 32l33 19-42 22 50 24" stroke="#566e8c" stroke-width="4"/><path d="M48 28h69l-19 9H69Zm-8 22h85l-22 10H65Z" stroke="#a5bad1" stroke-width="3"/><path d="M48 28v9m69-9v9M40 50v9m85-9v9" stroke="#f2c579" stroke-width="2"/><path d="M55 97 70 18 79 8M58 73h46M62 51h39" stroke="#c2d3e2" stroke-width="1.5"/></g>`);

const heatpumpArt=svg(`<defs><linearGradient id="hpbody" x2="1" y2="1"><stop stop-color="#cfd9e3"/><stop offset="1" stop-color="#71879b"/></linearGradient><linearGradient id="hpface" x2="1" y2="1"><stop stop-color="#11283a"/><stop offset="1" stop-color="#203d55"/></linearGradient></defs><ellipse cx="80" cy="100" rx="58" ry="8" fill="#000" opacity=".3"/><rect x="28" y="18" width="104" height="76" rx="10" fill="url(#hpbody)" stroke="#c8d4df"/><rect x="38" y="28" width="84" height="56" rx="8" fill="url(#hpface)" stroke="#6f8ca5"/><circle cx="66" cy="56" r="17" fill="none" stroke="#8fb2ca" stroke-width="3"/><path d="M66 39v34M49 56h34M54 44l24 24M78 44 54 68" stroke="#8fb2ca" stroke-width="1.8" opacity=".65"/><rect x="98" y="40" width="13" height="8" rx="2" fill="#59e1c0"/><rect x="98" y="54" width="16" height="8" rx="2" fill="#f3cf75"/><rect x="98" y="68" width="10" height="8" rx="2" fill="#71bdfb"/><path d="M44 94h72" stroke="#3f566d" stroke-width="4"/><path d="M44 16h72" stroke="#f9fcff" stroke-opacity=".5"/>`);
const boilerArt=svg(`<defs><linearGradient id="bbody" x2="1" y2="1"><stop stop-color="#dbe4ea"/><stop offset="1" stop-color="#7e95a9"/></linearGradient><linearGradient id="bglow" x2="0" y2="1"><stop stop-color="#ffcf73" stop-opacity=".8"/><stop offset="1" stop-color="#ff8a5f" stop-opacity=".15"/></linearGradient></defs><ellipse cx="80" cy="101" rx="52" ry="8" fill="#000" opacity=".3"/><rect x="44" y="12" width="72" height="84" rx="26" fill="url(#bbody)" stroke="#d4dee6"/><rect x="54" y="25" width="52" height="50" rx="18" fill="#102131" stroke="#6f879d"/><rect x="54" y="53" width="52" height="22" rx="0" fill="url(#bglow)"/><circle cx="80" cy="83" r="5" fill="#59e1c0"/><path d="M40 32h8m-8 18h8m-8 18h8M112 32h8m-8 18h8m-8 18h8" stroke="#8199ac" stroke-width="3" stroke-linecap="round"/>`);
const batteryArt=b=>{const i=b.i, known=b.soc!==null, f=known?b.soc:0, c=b.color, fill=f<15?'#ff8b79':'#39e5bc';
const cells=Array.from({length:10},(_,k)=>{let y=118-k*8.6;let fraction=known?Math.min(1,Math.max(0,f/10-k)):0;return `<g><path d="M43 ${y}l12 -5h63l-12 5z" fill="${fraction>0?fill:'#3c5166'}" opacity=".55"/><rect x="43" y="${y}" width="63" height="8" rx="1.7" fill="#182c40" stroke="#526a80" stroke-width=".45"/>${fraction>0?`<rect x="43" y="${y}" width="${63*fraction}" height="8" rx="1.7" fill="url(#cell${i})"/>`:''}<path d="M106 ${y}l12 -5v8l-12 5z" fill="${fraction>0?fill:'#24394e'}" opacity=".52"/></g>`}).join('');
return svg(`<defs><linearGradient id="metal${i}" x2="1" y2="1"><stop stop-color="#f3f6f7"/><stop offset=".3" stop-color="#b9c9d6"/><stop offset="1" stop-color="#64778b"/></linearGradient><linearGradient id="side${i}" x2="1" y2="1"><stop stop-color="#7e95aa"/><stop offset="1" stop-color="#263e54"/></linearGradient><linearGradient id="cell${i}" x2="0" y2="1"><stop stop-color="${fill}"/><stop offset="1" stop-color="${fill}" stop-opacity=".32"/></linearGradient><linearGradient id="glass${i}" x2="1" y2="1"><stop stop-color="#b4e8ff" stop-opacity=".16"/><stop offset=".5" stop-color="#b4e8ff" stop-opacity="0"/></linearGradient></defs><ellipse cx="98" cy="155" rx="80" ry="10" fill="#000" opacity=".55"/><path d="M18 146l29 -13h115l-27 21H32z" fill="#243a4b" stroke="#53718a"/><path d="M18 146v6l14 9h103l27-7v-8l-27 8H32z" fill="#0a1724"/><path d="M29 30l28-17h92l14 12v105l-29 17H41l-12-9z" fill="url(#side${i})" stroke="#a1b5c3"/><path d="M29 30l28-17h92l14 12-29 16H41z" fill="#d9e3eb"/><rect x="29" y="30" width="106" height="117" rx="9" fill="url(#metal${i})" stroke="#d5e1e9"/><rect x="36" y="37" width="92" height="94" rx="5" fill="#0b1c2b" stroke="#7990a3"/>${cells}<rect x="36" y="37" width="92" height="94" rx="5" fill="url(#glass${i})"/>${known?'':`<text x="82" y="86" text-anchor="middle" font-size="9" fill="#c6d9e7">SOC ONBEKEND</text>`}<text x="42" y="141" font-size="5.5" font-weight="bold" letter-spacing="1" fill="#31485a">MARSTEK / VENUS</text><circle cx="122" cy="139" r="3" fill="${c}"/><path d="M145 48l10-6m-10 12 10-6m-10 12 10-6m-10 67 10-6m-10 12 10-6" stroke="#182b3c" stroke-width="2"/><path d="M49 22h66l8 5H42z" fill="#9cabb7"/>`,'0 0 180 170');};
const colorGrid=grid===null?'#8293a8':grid>limit?'#ffb65e':grid< -limit?'#67bfff':'#8293a8';
// Positive branch value injects energy into the bus. Negative draws from it.
const branches=[{x:60,y:120,p:hpPower===null?null:-hpPower,c:'#71bdfb'},{x:100,y:0,p:pv,c:'#f3cf75'},{x:180,y:120,p:boilerPower===null?null:-boilerPower,c:'#ffb65e'},{x:300,y:0,p:load===null?null:-load,c:'#d5e6f4',estimate:estimated},...bat.map((b,i)=>({x:300+i*120,y:120,p:b.p===null?null:-b.p,c:b.color})),{x:500,y:0,p:grid,c:colorGrid}];
const track=(x1,y1,x2,y2,p,c,estimate=false)=>{const active=p!==null&&Math.abs(p)>limit;const a=p<0?[x2,y2,x1,y1]:[x1,y1,x2,y2];const d=`M${a[0]} ${a[1]}L${a[2]} ${a[3]}`;return `<path d="${d}" stroke="#273b50" stroke-width="8" fill="none"/><path d="${d}" stroke="${p===null?'#526579':active?c:'#67839c'}" stroke-width="1.5" fill="none" ${p===null||estimate?'stroke-dasharray="3 4"':''}/>${active?`<path class="moving" d="${d}" stroke="${c}" stroke-width="3" stroke-dasharray="5 13" stroke-linecap="round" fill="none" opacity="${estimate?.65:1}"/><path d="M-5 -4 L1 0 L-5 4" transform="translate(${(a[0]+a[2])/2} ${(a[1]+a[3])/2}) rotate(${Math.atan2(a[3]-a[1],a[2]-a[0])*180/Math.PI})" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`:''}`;};
const nodes=[...new Set(branches.map(b=>b.x))].sort((a,b)=>a-b);
// Horizontal current is the signed cumulative injection from the left.
// Do not infer bus flows when any branch is unmeasured.
const busKnown=branches.every(b=>b.p!==null&&!b.estimate);
const horizontal=nodes.slice(0,-1).map((x,i)=>track(x,60,nodes[i+1],60,busKnown?branches.filter(b=>b.x<=x).reduce((a,b)=>a+b.p,0):null,'#8bd9ed')).join('');
const flow=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">${horizontal}${branches.map(b=>track(b.x,b.y,b.x,60,b.p,b.c,b.estimate)).join('')}${nodes.map(x=>`<circle cx="${x}" cy="60" r="2" fill="#7894ab"/>`).join('')}</svg>`;
const tariff=st(cfg.p1.tarief); const tariffText=tariff&&!['unknown','unavailable'].includes(tariff.state)?esc(tariff.state):'—';

const pct=n=>n===null?'—':fmt(n,1)+'%';
const kwh=n=>n===null?'— kWh':fmt(n,2)+' kWh';
const reading=(id,unit)=>{let n=num(id);if(n===null)return null;let u=String(st(id).attributes.unit_of_measurement||'');if(unit==='kWh'&&u==='Wh')return n/1000;return u.toLowerCase()===unit.toLowerCase()?n:null;};
const day=(id)=>reading(id,'kWh');
const fresh=id=>{let s=st(id);if(!s||!s.last_updated)return '—';let n=(Date.now()-Date.parse(s.last_updated))/1000;if(!Number.isFinite(n))return '—';return n<60?Math.max(0,Math.floor(n))+' s geleden':Math.floor(n/60)+' min geleden';};
const duration=h=>{if(h===null||!Number.isFinite(h)||h<0)return '—';let m=Math.round(h*60);return Math.floor(m/60)+' u '+String(m%60).padStart(2,'0')+' min';};
const row=(l,v)=>`<div class="meterrow"><span>${l}</span><b>${v}</b></div>`;
const measure=(id,unit,d=1)=>fmt(reading(id,unit),d)+' '+unit;
const available=bat.filter(b=>b.p!==null).length;
const charging=bat.filter(b=>b.p!==null&&b.p>limit).length;
const discharging=bat.filter(b=>b.p!==null&&b.p< -limit).length;
const idle=bat.filter(b=>b.p!==null&&Math.abs(b.p)<=limit).length;
const free=stored===null?null:capacity-stored;
const rating=bat.reduce((a,b)=>a+b.max_vermogen_w,0);
const mixed=charging>0&&discharging>0;
const netMode=grid===null?'Netmeting ontbreekt':grid>limit?'Net levert energie':grid< -limit?'Teruglevering actief':'Net vrijwel in balans';
const systemMode=bp===null?'Meetdata onvolledig':mixed?'Gemengd bedrijf':charging?'Accu’s laden':discharging?'Accu’s ontladen':'Accu’s in rust';
const pvPositive=pv===null?null:Math.max(0,pv); const pvIdle=pv===null?null:Math.max(0,-pv);
const flowValid=pvPositive!==null&&load!==null&&ch!==null&&dis!==null&&gridIn!==null&&gridOut!==null;
const sourceTotal=flowValid?pvPositive+dis+gridIn:null;
const sinkTotal=flowValid?load+ch+gridOut+pvIdle+knownHeatLoads+evPower:null;
const share=(n,t)=>n===null||t===null||t<=limit?null:100*n/t;
const section=(n,name,sub)=>`<div class="sectionhead"><span><em>${n}</em> ${name}</span><small>${sub}</small></div>`;
const metric=(label,v,desc,c)=>`<div class="metric" style="--accent:${c}"><div class="eyebrow">${label}</div><div class="mvalue">${v}</div><div class="detail">${desc}</div></div>`;
const tile=(label,value,detail,art,color)=>`<section class="tile source" style="--accent:${color}"><div class="eyebrow">${label}</div><div class="art">${art}</div><div class="value">${value}</div><div class="detail">${detail}</div></section>`;
const equipment=(label,value,detail,art,color,rows='')=>`<section class="tile equip" style="--accent:${color}"><div class="eyebrow">${label}</div><div class="art">${art}</div><div class="value">${value}</div><div class="detail">${detail}</div>${rows?`<div class="data" style="margin-top:10px">${rows}</div>`:''}</section>`;
const battery=b=>{const p=b.p;const fraction=p===null?null:Math.abs(p)/b.max_vermogen_w*100;const eta=p===null||Math.abs(p)<=limit||b.energy===null?null:(p>0?b.capaciteit_kwh-b.energy:b.energy)/(Math.abs(p)/1000);let temp=b.t===null?'—':fmt(b.t,1)+' '+esc(st(b.tempid)?.attributes.unit_of_measurement||'°C');return `<section class="battery" style="--accent:${b.color}"><div class="bathead"><div><div class="eyebrow">OPSLAGMODULE 0${b.i+1}</div><div class="batname">${esc(b.naam)}</div></div><div class="status"><i style="background:${b.color}"></i>${b.mode}</div></div><div class="batvisual"><div class="batteryart ${p!==null&&Math.abs(p)>limit?'energized':''}">${batteryArt(b)}</div><div class="batnumbers"><span class="eyebrow">LAADNIVEAU</span><strong>${b.soc===null?'—':fmt(b.soc)}<small>%</small></strong><div class="detail">${kwh(b.energy)} opgeslagen</div><div class="bpower">${watts(p)}</div><div class="detail">${p===null?'Geen vermogensmeting':p>limit?'Naar de accu':p< -limit?'Uit de accu':'Stand-byverbruik'}</div></div></div><div class="gaugecaption"><span>Omvormerbelasting</span><b>${pct(fraction)}</b></div><div class="segments">${Array.from({length:20},(_,i)=>`<i style="background:${fraction!==null&&fraction>i*5?'var(--accent)':'#25384b'};opacity:${fraction!==null&&fraction>i*5?'.9':'.65'}"></i>`).join('')}</div><div class="specgrid"><div><span>Vrije opslag</span><b>${kwh(b.energy===null?null:b.capaciteit_kwh-b.energy)}</b></div><div><span>${p!==null&&p>limit?'Tot 100%':p!==null&&p< -limit?'Tot 0%':'Resterende tijd'} · indicatie</span><b>${duration(eta)}</b></div><div><span>AC-stroom</span><b>${fmt(b.ac,2)} A</b></div><div><span>Accutemperatuur</span><b>${temp}</b></div></div><div class="tech"><div class="techlabel">TECHNISCHE GEGEVENS</div>${row('Nominale capaciteit',kwh(b.capaciteit_kwh))}${row('Nominaal AC-vermogen',watts(b.max_vermogen_w))}${row('AC-spanning',measure(b.spanning,'V'))}${row('Frequentie',measure(b.frequentie,'Hz',2))}${row('Afgenomen totaal',kwh(day(b.afgenomen_totaal)))}${row('Teruggeleverd totaal',kwh(day(b.teruggeleverd_totaal)))}${row('DC-spanning',measure(b.dc_spanning,'V'))}${row('DC-stroom',measure(b.dc_stroom,'A',2))}${row('Omvormerstatus',esc(st(b.omvormer_status)?.state||'—'))}${row('Batterijvermogen',fmt(num(b.batterijvermogen),1)+' W')}${row('Marstek AC-vermogen',fmt(num(b.ac_vermogen),1)+' W')}${row('Conversierendement',measure(b.rendement,'%',1))}${row('Cycli',fmt(num(b.cycli)))}${row('Geladen vandaag',kwh(day(b.geladen_vandaag)))}${row('Ontladen vandaag',kwh(day(b.ontladen_vandaag)))}${row('Fase',b.fase?esc(b.fase):'Niet ingesteld')}</div><div class="batteryfoot"><span>Meter: ${p===null?'onbekend':'beschikbaar'}</span><span>Modbus: ${num(b.ac_stroom)===null?'onbekend':'beschikbaar'}</span></div></section>`;};
const flowShare=(label,n,t,c)=>`<div class="flowshare"><span><i style="background:${c}"></i>${label}</span><b>${kw(n)}</b><small>${pct(share(n,t))}</small></div>`;
const pvDays=day(cfg.zonnepanelen.opwek_vandaag), importDay=day(cfg.p1.afname_vandaag), exportDay=day(cfg.p1.teruglevering_vandaag), chargedDay=total(bat.map(b=>day(b.geladen_vandaag))), dischargedDay=total(bat.map(b=>day(b.ontladen_vandaag)));
const phaseCard=i=>{let f=cfg.p1.fasen[i], a=power(f.afname), e=power(f.teruglevering), net=a===null||e===null?null:a-e, amp=reading(f.stroom,'A'), voltage=reading(f.spanning,'V');return `<section class="phasecard"><div class="phasehead"><b>L${i+1}</b><span>FASE ${i+1}</span></div><div class="phasevalue">${kw(pvph[i])}<small>PV-productie</small></div>${row('PV-spanning',measure(cfg.zonnepanelen.spanningen[i],'V'))}${row('PV-stroom',measure(cfg.zonnepanelen.stromen[i],'A',2))}${row('Netto netvermogen',net===null?'—':kw(Math.abs(net))+' '+(net>limit?'afname':net< -limit?'terug':'balans'))}${row('Netspanning',fmt(voltage,1)+' V')}${row('Netstroom',fmt(amp,2)+' A')}${cfg.nominaal_aansluiting_a&&amp!==null?row('Belasting aansluiting',pct(100*amp/cfg.nominaal_aansluiting_a)):''}</section>`;};
const diag=(label,id,isValid)=>`<div class="diag"><i style="background:${isValid?'#39e5bc':'#ffb65e'}"></i><div><b>${label}</b><small>${isValid?'Beschikbaar':'Geen geldige data'} · ${fresh(id)}</small></div></div>`;
const date=new Date().toLocaleString('nl-NL',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
return `<div class="energy control">${section('03','VERMOGENSVERDELING','Momentopname · geen historische grafieken')}<div class="triple"><section class="detailcard"><div class="eyebrow">INKOMENDE ENERGIE</div><div class="largeval">${kw(sourceTotal)}</div>${flowShare('Zonnepanelen',pvPositive,sourceTotal,'#f6d372')}${flowShare('Accu’s ontladen',dis,sourceTotal,'#ffad72')}${flowShare('Netafname',gridIn,sourceTotal,'#71bdfb')}</section><section class="detailcard"><div class="eyebrow">UITGAANDE ENERGIE</div><div class="largeval">${kw(sinkTotal)}</div>${flowShare(estimated?'Overige woning (schatting)':'Overige woning',load,sinkTotal,'#d5e6f4')}${flowShare('PV eigen verbruik',pvIdle,sinkTotal,'#f6d372')}${flowShare('Warmtepomp',hpPower,sinkTotal,'#71bdfb')}${flowShare('Boiler',boilerPower,sinkTotal,'#ffb65e')}${flowShare('Laadpaal',evPower,sinkTotal,'#8bd9ed')}${flowShare('Accu’s afname incl. stand-by',ch,sinkTotal,'#39e5bc')}${flowShare('Teruglevering',gridOut,sinkTotal,'#71bdfb')}</section><section class="detailcard"><div class="eyebrow">WARMTESYSTEEM</div><div class="largeval">${kw(heatTotal)}</div>${row('Warmtepomp totaal elektrisch',kw(wpTotal))}${row('Waarvan tapwater',kw(boilerPower))}${row('WP thermisch',kw(power(cfg.warmtepomp.thermisch_vermogen)))}${row('WP COP',fmt(num(cfg.warmtepomp.cop) ?? (wpTotal>limit&&power(cfg.warmtepomp.thermisch_vermogen)!==null?power(cfg.warmtepomp.thermisch_vermogen)/wpTotal:null),2))}${row('Boiler setpoint',measure(cfg.boiler.setpoint,'°C',1))}</section></div>
${section('04','DRIEFASENINSTALLATIE','Onafhankelijke PV-meter en P1')}<div class="phasegrid">${[0,1,2].map(phaseCard).join('')}</div><div class="lower" style="margin-top:12px"><section class="detailcard"><div class="eyebrow">DAGTOTALEN · OPTIONELE SENSOREN</div>${row('Opgewekt vandaag',kwh(pvDays))}${row('Accu’s geladen',kwh(chargedDay))}${row('Accu’s ontladen',kwh(dischargedDay))}${row('Net afgenomen',kwh(importDay))}${row('Net teruggeleverd',kwh(exportDay))}</section><section class="detailcard"><div class="eyebrow">INSTALLATIESTATUS</div>${row('Actief tarief',tariffText)}${row('Accu’s in bedrijf',charging+discharging+' / '+bat.length)}${row('Accu’s in stand-by',idle+' / '+bat.length)}${row('Netto accuvermogen',bp===null?'—':kw(Math.abs(bp))+' · '+(bp>limit?'laden':bp< -limit?'ontladen':'balans'))}${row('Warmtepompstatus',hpMode)}${row('Boilerstatus',boilerMode)}${row('Gemengd bedrijf',available===3?(mixed?'Ja':'Nee'):'Onbekend')}${row('Nominaal opslagvermogen',kw(rating))}</section></div>
${section('05','COMMUNICATIE & DIAGNOSTIEK','Beschikbaarheid en laatste statusupdate')}<div class="diagnostics">${bat.map(b=>diag(esc(b.naam)+' · elektrameter',b.meter,b.p!==null)+diag(esc(b.naam)+' · Marstek',b.ac_stroom,num(b.ac_stroom)!==null)).join('')}${cfg.zonnepanelen.fasen.map((id,i)=>diag('PV · L'+(i+1),id,pvph[i]!==null)).join('')}${diag('P1 · afname',cfg.p1.afname,gridIn!==null)}${diag('P1 · teruglevering',cfg.p1.teruglevering,gridOut!==null)}${diag('Warmtepomp · vermogen',cfg.warmtepomp.vermogen,hpPower!==null)}${diag('Boiler · vermogen',shared?cfg.warmtepomp.vermogen:cfg.boiler.vermogen,boilerPower!==null)}</div>${warnings.length?`<aside><strong>Meetgegevens controleren</strong>${warnings.map(w=>`<div>${esc(w)}</div>`).join('')}</aside>`:''}<footer>Onbekende waarden blijven — · Niet beschikbare sensoren blijven onbekend · Laatste statusupdate is geen verbindingsheartbeat.</footer></div>`;


}

export function carWeather(states,hass){
 const num=id=>{const v=states[id]?.state;return v!=null&&v!==''&&Number.isFinite(Number(v))?Number(v):null};
// Find the installed Home Assistant weather entity automatically.
// Prefer Home/forecast_home and entities capable of returning daily forecasts.
const whass=typeof hass!=='undefined'?hass:this.hass;
const weatherEntities=Object.values(states).filter(e=>e?.entity_id?.startsWith('weather.') && !['unknown','unavailable'].includes(e.state));
const preferredWeather=['weather.forecast_home','weather.home','weather.thuis'];
const dailyWeather=weatherEntities.filter(e=>(Number(e.attributes?.supported_features)||0)&1);
const weatherPool=dailyWeather.length?dailyWeather:weatherEntities;
const weatherEntity=preferredWeather.map(id=>weatherPool.find(e=>e.entity_id===id)).find(Boolean)||weatherPool[0]||null;
const weatherId=weatherEntity?.entity_id;
const weatherNow=Date.now();
const weatherZone=whass?.config?.time_zone||Intl.DateTimeFormat().resolvedOptions().timeZone;
const dayParts=date=>{
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:weatherZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
  return Object.fromEntries(parts.filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
};
const weatherDateKey=date=>{
  if(typeof date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(date))return date;
  const dt=new Date(date);
  if(!Number.isFinite(dt.getTime()))return '';
  const d=dayParts(dt);return d.year+'-'+d.month+'-'+d.day;
};
const weatherToday=dayParts(new Date(weatherNow));
const weatherHour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:weatherZone,hour:'2-digit',hourCycle:'h23'}).format(new Date(weatherNow)));
const weatherTomorrow=weatherHour>=18;
const weatherTargetDate=new Date(Date.UTC(Number(weatherToday.year),Number(weatherToday.month)-1,Number(weatherToday.day)+(weatherTomorrow?1:0)));
const weatherTargetKey=weatherTargetDate.toISOString().slice(0,10);
if(!this.__energyWeather41 || this.__energyWeather41.id!==weatherId)this.__energyWeather41={id:weatherId,items:[],next:0,loading:false,fetched:0};
const weatherCache=this.__energyWeather41;
// A read-only service call every 30 minutes at most, not each clock redraw.
// Failed requests retry after 10 minutes; old cache is not displayed indefinitely.
if(weatherId && typeof whass?.callWS==='function' && !weatherCache.loading && weatherNow>=weatherCache.next){
  weatherCache.loading=true;
  weatherCache.next=weatherNow+600000;
  Promise.resolve().then(()=>whass.callWS({
    type:'call_service',domain:'weather',service:'get_forecasts',
    service_data:{type:'daily'},target:{entity_id:weatherId},return_response:true
  })).then(result=>{
    const response=result?.response||result?.result?.response||result;
    const items=response?.[weatherId]?.forecast;
    if(Array.isArray(items)&&items.length){
      weatherCache.items=items;weatherCache.fetched=Date.now();weatherCache.next=Date.now()+1800000;
    }
  }).catch(()=>{}).finally(()=>{weatherCache.loading=false;});
}
// Hourly rain data is cached independently; daily forecast remains the fallback.
if(weatherId && typeof whass?.callWS==='function' && ((Number(weatherEntity?.attributes?.supported_features)||0)&2) && !weatherCache.hourlyLoading && weatherNow>=(weatherCache.hourlyNext||0)){
  weatherCache.hourlyLoading=true;weatherCache.hourlyNext=weatherNow+600000;
  Promise.resolve().then(()=>whass.callWS({
    type:'call_service',domain:'weather',service:'get_forecasts',
    service_data:{type:'hourly'},target:{entity_id:weatherId},return_response:true
  })).then(result=>{
    const response=result?.response||result?.result?.response||result;
    const items=response?.[weatherId]?.forecast;
    if(Array.isArray(items)&&items.length){weatherCache.hourlyItems=items;weatherCache.hourlyFetched=Date.now();weatherCache.hourlyNext=Date.now()+1800000;}
  }).catch(()=>{}).finally(()=>{weatherCache.hourlyLoading=false;});
}
const weatherFreshItems=weatherCache.fetched&&weatherNow-weatherCache.fetched<=21600000?weatherCache.items:[];
const weatherForecast=weatherFreshItems.find(item=>weatherDateKey(item.datetime)===weatherTargetKey && item.condition);
const weatherTomorrowKey=new Date(Date.UTC(Number(weatherToday.year),Number(weatherToday.month)-1,Number(weatherToday.day)+1)).toISOString().slice(0,10);
const weatherTomorrowForecast=weatherFreshItems.find(item=>weatherDateKey(item.datetime)===weatherTomorrowKey);
const forecastCelsius=value=>{
  if(value===null||value===undefined||value===''||!Number.isFinite(Number(value)))return null;
  const n=Number(value);
  return weatherEntity?.attributes?.temperature_unit==='°F'?(n-32)*5/9:n;
};
const weatherTomorrowHigh=forecastCelsius(weatherTomorrowForecast?.temperature);
const weatherTomorrowLow=forecastCelsius(weatherTomorrowForecast?.templow);
const weatherCondition=weatherForecast?.condition||weatherEntity?.state||'unknown';
const weatherLabel=weatherForecast?(weatherTomorrow?'Morgen':'Vandaag'):(weatherEntity?'Actueel':'Geen weerdata');
// Display the strongest predicted hourly rain on the selected day (mm/hour).
// If only a daily total is available, use separate thresholds for mm/day.
const precipitationMm=value=>{
  if(value===null||value===undefined||value===''||!Number.isFinite(Number(value))||Number(value)<0)return null;
  return Number(value)*(['in','inch','inches'].includes(String(weatherEntity?.attributes?.precipitation_unit||'mm').toLowerCase())?25.4:1);
};
const weatherHourlyItems=weatherCache.hourlyFetched&&weatherNow-weatherCache.hourlyFetched<=21600000?(weatherCache.hourlyItems||[]):[];
const weatherRainHours=weatherHourlyItems.filter(item=>weatherDateKey(item.datetime)===weatherTargetKey && (weatherTomorrow||new Date(item.datetime).getTime()>=weatherNow-3600000) && !['snowy','snowy-rainy','hail'].includes(item.condition)).map(item=>precipitationMm(item.precipitation)).filter(v=>v!==null);
const weatherMaxHour=weatherRainHours.length?Math.max(...weatherRainHours):null;
const weatherRainTotal=precipitationMm(weatherForecast?.precipitation);
const rainLevelFor=(amount,thresholds)=>amount===null?null:amount<=0?0:1+thresholds.filter(limit=>amount>=limit).length;
const weatherRainLevel=weatherMaxHour!==null&&(weatherMaxHour>0||weatherRainTotal===null||weatherRainTotal===0)
  ?rainLevelFor(weatherMaxHour,[.25,.75,2,5])
  :rainLevelFor(weatherRainTotal,[.5,2,5,12]);
const weatherIcon=(condition,x,y,rainLevel=null)=>{
  const c=String(condition||'unknown').toLowerCase();
  const defs=`<defs>
    <linearGradient id="wpCloud44" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#f8fcff"/><stop offset=".35" stop-color="#d5e8f4"/><stop offset=".73" stop-color="#8ba9bf"/><stop offset="1" stop-color="#456480"/></linearGradient>
    <radialGradient id="wpSun44" cx="32%" cy="25%" r="80%"><stop stop-color="#fff5bb"/><stop offset=".38" stop-color="#ffe17b"/><stop offset=".74" stop-color="#f5a823"/><stop offset="1" stop-color="#c46c13"/></radialGradient>
    <linearGradient id="wpRay44" x2="0" y2="1"><stop stop-color="#fff2a1"/><stop offset="1" stop-color="#f7ad36"/></linearGradient>
    <linearGradient id="wpMoon44" x1="0%" y1="0%" x2="90%" y2="100%"><stop stop-color="#f2faff"/><stop offset=".45" stop-color="#d0e4f6"/><stop offset="1" stop-color="#6486a5"/></linearGradient>
    <linearGradient id="wpRain44" x1="0%" y1="0%" x2="85%" y2="100%"><stop stop-color="#c3f5ff"/><stop offset=".35" stop-color="#63c7ff"/><stop offset="1" stop-color="#1477c6"/></linearGradient>
    <radialGradient id="wpHail44" cx="29%" cy="22%" r="80%"><stop stop-color="#fff"/><stop offset=".45" stop-color="#cee8fa"/><stop offset="1" stop-color="#668ea8"/></radialGradient>
  </defs>`;
  const cloudShape='M8 26C3 26 1 23 1 18C1 13 5 10 10 11C11 4 18 2 23 7C28 4 34 8 34 14C41 15 42 25 34 26Z';
  const cloud=`<path d="${cloudShape}" transform="translate(0 2.2)" fill="#061525" opacity=".8"/><path d="${cloudShape}" fill="url(#wpCloud44)" stroke="#aac7df" stroke-width=".6"/><path d="M5 17Q6 11 11 13Q13 5 19 6Q22 6 24 9Q29 7 32 12" fill="none" stroke="#fff" stroke-opacity=".70" stroke-width="1.25" stroke-linecap="round"/>`;
  const level=rainLevel===null?(c==='pouring'?5:3):Math.max(0,Math.min(5,rainLevel));
  const dropSizes=[0,.57,.72,.90,1.07,1.23], dropScale=dropSizes[level];
  const rain=Array.from({length:level},(_,i)=>{
    const cx=level===1?20:5+i*30/(level-1), cy=29+(i%2)*.9;
    return `<g transform="translate(${cx} ${cy}) scale(${dropScale})"><path d="M0 0Q-3.5 5 -2.7 7.3Q0 11 2.7 7.3Q3.5 5 0 0Z" transform="translate(.6 .8)" fill="#06253b" opacity=".8"/><path d="M0 0Q-3.5 5 -2.7 7.3Q0 11 2.7 7.3Q3.5 5 0 0Z" fill="url(#wpRain44)" stroke="#a8e8ff" stroke-width=".35"/><path d="M-.7 2.8Q-2.1 5 -1.6 6" fill="none" stroke="#e0f7ff" stroke-width=".65" stroke-linecap="round" opacity=".82"/></g>`;
  }).join('');
  const snow=[8,20,32].map(cx=>`<g transform="translate(${cx} 34)" stroke-linecap="round" fill="none"><path d="M0 -4.5V4.5M-4 -2.2L4 2.2M-4 2.2L4 -2.2" stroke="#38617d" stroke-width="2.6" transform="translate(0 .8)"/><path d="M0 -4.5V4.5M-4 -2.2L4 2.2M-4 2.2L4 -2.2" stroke="#dff6ff" stroke-width="1.5"/></g>`).join('');
  const hail=[8,20,32].map(cx=>`<circle cx="${cx}" cy="35" r="3" fill="#061525" opacity=".7"/><circle cx="${cx}" cy="34" r="3" fill="url(#wpHail44)" stroke="#c7e9ff" stroke-width=".4"/>`).join('');
  let body='';
  if(c==='sunny'){
    const rays=Array.from({length:8},(_,i)=>`<path d="M20 2V7" transform="rotate(${i*45} 20 20)" stroke="url(#wpRay44)" stroke-width="2.2" stroke-linecap="round"/>`).join('');
    body=`<g filter="url(#pipeGlow)" opacity=".42">${rays}<circle cx="20" cy="20" r="11" fill="#ffb138"/></g>${rays}<circle cx="20" cy="21" r="11" fill="#a56315" opacity=".8"/><circle cx="20" cy="20" r="10.8" fill="url(#wpSun44)" stroke="#ffda75" stroke-width=".5"/><path d="M12 17Q15 11 21 11" fill="none" stroke="#fff4b7" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`;
  }else if(c==='clear-night'){
    const shape='M27 3C11 1 3 12 7 26C11 37 31 37 35 23C21 28 12 15 27 3Z';
    body=`<path d="${shape}" transform="translate(1 1.6)" fill="#29435d"/><path d="${shape}" fill="url(#wpMoon44)" stroke="#d2eaff" stroke-width=".65"/><path d="M10 15Q13 6 22 5" fill="none" stroke="#fff" stroke-width="1.1" opacity=".75"/><path d="M32 2V10M28 6H36" stroke="#e6f4ff" stroke-width="1.4" stroke-linecap="round"/>`;
  }else if(c==='hail'){body=cloud+hail;}
  else if(c==='snowy'||c==='snowy-rainy'){body=cloud+snow;}
  else if(['rainy','pouring','lightning-rainy','lightning'].includes(c)){body=cloud+rain;}
  else if(rainLevel>0&&['cloudy','partlycloudy','fog','windy','windy-variant'].includes(c)){body=cloud+rain;}
  else if(['cloudy','partlycloudy','fog','windy','windy-variant','exceptional'].includes(c)){body=`<g transform="translate(0 5)">${cloud}</g>`;}
  else{body='<path d="M16 12Q16 6 22 6Q29 6 29 12Q29 16 22 19V23" stroke="#7995aa" fill="none" stroke-width="2"/><circle cx="22" cy="29" r="1.2" fill="#7995aa"/>';}
  return `<g transform="translate(${x} ${y}) scale(1.05)">${defs}${body}</g>`;
};

const outside=num('sensor.daikin_altherma_4_buitentemperatuur')??forecastCelsius(weatherEntity?.attributes?.temperature);
return {outside,high:weatherTomorrowHigh,icon:`<svg viewBox="0 0 46 46" width="100%" height="100%">${weatherIcon(weatherTomorrowForecast?.condition||'unknown',1,3)}</svg>`};
}
