// Update only changed DOM/SVG nodes. Identical SVG animation nodes keep running.
const animationTags=new Set(['animate','animateMotion','animateTransform','set']);
function compatible(a,b){
  return a.nodeType===b.nodeType && (a.nodeType!==1 ||
    (a.localName===b.localName && a.namespaceURI===b.namespaceURI &&
    (a.id||'')===(b.id||'')));
}
function continuousRotor(el){
  if(el.localName!=='g'||!/^rotate\(/.test(el.getAttribute('transform')||''))return null;
  const inner=el.firstElementChild;
  if(inner?.localName!=='g')return null;
  const anim=Array.from(inner.children).find(x=>x.localName==='animateTransform'&&x.getAttribute('type')==='rotate'&&x.getAttribute('repeatCount')==='indefinite');
  return anim?.getAttribute('dur')||null;
}
function syncAttributes(a,b,keepRotation=false){
  for(const attr of Array.from(a.attributes)){
    if(keepRotation&&attr.localName==='transform')continue;
    if(!b.hasAttributeNS(attr.namespaceURI,attr.localName))a.removeAttributeNS(attr.namespaceURI,attr.localName);
  }
  for(const attr of Array.from(b.attributes)){
    if(keepRotation&&attr.localName==='transform')continue;
    if(a.getAttributeNS(attr.namespaceURI,attr.localName)!==attr.value)a.setAttributeNS(attr.namespaceURI,attr.name,attr.value);
  }
}
function sameAnimation(a,b){
  const attrs=el=>Array.from(el.attributes).filter(x=>x.localName!=='begin');
  const aa=attrs(a),bb=attrs(b);
  return aa.length===bb.length&&bb.every(x=>a.getAttributeNS(x.namespaceURI,x.localName)===x.value);
}
// An animation added inside an SVG already ticking for minutes must start
// relative to the SVG's current timeline, not at time zero.
function hydrateFixed(node,layers){
  if(node.nodeType!==1||!layers)return;
  const selector='[data-ec-static]';
  const fixed=[...(node.hasAttribute('data-ec-static')?[node]:[]),...node.querySelectorAll(selector)];
  for(const g of fixed){
    const id=g.getAttribute('data-ec-static');
    const markup=layers.get(id);
    if(typeof markup!=='string')throw Error('Missing fixed SVG layer: '+id);
    // Populate in the SVG namespace on the detached clone, before it is shown.
    g.innerHTML=markup;
    g.setAttribute('data-ec-static-ready','1');
  }
}
function fresh(node,parent,replaces=null,layers=null){
  const n=node.cloneNode(true),existingSvg=parent.nodeType===1?(parent.localName==='svg'?parent:parent.closest('svg')):null;
  hydrateFixed(n,layers);
  if(existingSvg&&n.nodeType===1){
    const t=existingSvg.getCurrentTime?.();
    if(Number.isFinite(t)&&t>0.1){
      const list=[...(animationTags.has(n.localName)?[n]:[]),...n.querySelectorAll('animate,animateMotion,animateTransform,set')];
      for(const a of list){
        const raw=a.getAttribute('begin')||'0s';
        if(/^-?[0-9.]+s$/.test(raw))a.setAttribute('begin',(t+parseFloat(raw))+'s');
      }
    }
  }
  if(replaces)replaces.replaceWith(n);else parent.append(n);
}
function patchNode(a,b,layers){
  if(!compatible(a,b)){fresh(b,a.parentNode,a,layers);return}
  // Immutable background, image references, and fittings are never diffed.
  if(layers&&a.nodeType===1&&a.getAttribute('data-ec-static-ready')==='1'&&a.hasAttribute('data-ec-static')&&a.getAttribute('data-ec-static')===b.getAttribute('data-ec-static'))return;
  if(a.isEqualNode(b))return;
  if(a.nodeType===3||a.nodeType===8){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return}
  if(a.nodeType!==1)return;
  if(animationTags.has(a.localName)){
    // Changing only phase offsets on each refresh resets SMIL animations.
    // Keep existing timing when motion, duration and direction are unchanged.
    if(!sameAnimation(a,b))fresh(b,a.parentNode,a,layers);
    return;
  }
  const rotorA=continuousRotor(a),rotorB=continuousRotor(b);
  syncAttributes(a,b,!!rotorA&&rotorA===rotorB);
  patchChildren(a,b,layers);
}
function patchChildren(a,b,layers){
  const desired=Array.from(b.childNodes);
  for(let i=0;i<desired.length;i++){
    const current=a.childNodes[i],next=desired[i];
    if(!current){fresh(next,a,null,layers);continue}
    patchNode(current,next,layers);
  }
  while(a.childNodes.length>desired.length)a.lastChild.remove();
}
const precipitationStyle=(condition,amount,unit='mm')=>{
 const c=String(condition||'unknown').toLowerCase();
 let n=amount===null||amount===undefined||amount===''||typeof amount==='boolean'?null:Number(amount);
 if(n!==null&&(!Number.isFinite(n)||n<0))n=null;
 if(n!==null&&['in','inch','inches'].includes(String(unit).toLowerCase()))n*=25.4;
 const kind=c==='hail'?'hail':['snowy','snowy-rainy'].includes(c)?'snowy':['rainy','pouring','lightning-rainy'].includes(c)||(n!==null&&n>0)?'rainy':null;
 if(kind)return {condition:kind,level:c==='pouring'||(n!==null&&n>=10)?3:n!==null&&n>=2?2:1};
 return {condition:['sunny','clear-night'].includes(c)?'sunny':['cloudy','partlycloudy','fog','windy','windy-variant','exceptional','lightning'].includes(c)?'cloudy':c,level:0};
};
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
  const level=rainLevel===null?(c==='pouring'?3:1):Math.max(0,Math.min(3,Number(rainLevel)||0));
  const positions=level===1?[20]:level===2?[12,28]:level===3?[6,20,34]:[];
  const dropScale=.94;
  const rain=positions.map((cx,i)=>{
    const cy=29+(i%2)*.9;
    return `<g transform="translate(${cx} ${cy}) scale(${dropScale})"><path d="M0 0Q-3.5 5 -2.7 7.3Q0 11 2.7 7.3Q3.5 5 0 0Z" transform="translate(.6 .8)" fill="#06253b" opacity=".8"/><path d="M0 0Q-3.5 5 -2.7 7.3Q0 11 2.7 7.3Q3.5 5 0 0Z" fill="url(#wpRain44)" stroke="#a8e8ff" stroke-width=".35"/><path d="M-.7 2.8Q-2.1 5 -1.6 6" fill="none" stroke="#e0f7ff" stroke-width=".65" stroke-linecap="round" opacity=".82"/></g>`;
  }).join('');
  const snow=positions.map(cx=>`<g transform="translate(${cx} 34)" stroke-linecap="round" fill="none"><path d="M0 -4.5V4.5M-4 -2.2L4 2.2M-4 2.2L4 -2.2" stroke="#38617d" stroke-width="2.6" transform="translate(0 .8)"/><path d="M0 -4.5V4.5M-4 -2.2L4 2.2M-4 2.2L4 -2.2" stroke="#dff6ff" stroke-width="1.5"/></g>`).join('');
  const hail=positions.map(cx=>`<circle cx="${cx}" cy="35" r="3" fill="#061525" opacity=".7"/><circle cx="${cx}" cy="34" r="3" fill="url(#wpHail44)" stroke="#c7e9ff" stroke-width=".4"/>`).join('');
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

/* Read the existing header's daily forecast cache without fetching or exposing
   any installation entity configuration. Use the same date and thresholds as
   the other centrales. */
function forecastSymbol(root){
 if(root.id!=='energy-header')return null;
 const cache=root.__energyWeather41,now=Date.now();
 if(!cache?.fetched||now-cache.fetched>21600000||!Array.isArray(cache.items))return null;
 const zone='Europe/Amsterdam';
 const format=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
 const parts=value=>Object.fromEntries(format.formatToParts(value).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
 const d=parts(new Date(now)),hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',hourCycle:'h23'}).format(new Date(now)));
 const target=new Date(Date.UTC(+d.year,+d.month-1,+d.day+(hour>=18?1:0))).toISOString().slice(0,10);
 const key=value=>{
  if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value))return value;
  const date=new Date(value);if(!Number.isFinite(date.getTime()))return '';
  const p=parts(date);return p.year+'-'+p.month+'-'+p.day;
 };
 const item=cache.items.find(i=>i.condition&&key(i.datetime)===target);
 return item?precipitationStyle(item.condition,item.precipitation,item.precipitation_unit||'mm'):null;
}
function replaceWeatherSymbol(fragment,weather){
 const old=fragment.querySelector('#wpRain44')?.parentElement?.parentElement;
 if(!old||old.localName!=='g')return;
 if(!weather){
   const has=fill=>!!old.querySelector('[fill="url(#'+fill+')"]');
   const directCloud=Array.from(old.children).some(n=>n.getAttribute('fill')==='url(#wpCloud44)');
   const snow=Array.from(old.children).some(n=>n.localName==='g'&&n.getAttribute('stroke-linecap')==='round'&&n.getAttribute('fill')==='none');
   const kind=has('wpSun44')||has('wpMoon44')?'sunny':has('wpHail44')?'hail':snow?'snowy':directCloud?'rainy':has('wpCloud44')?'cloudy':'unknown';
   weather=precipitationStyle(kind,null);
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.innerHTML=weatherIcon(weather.condition,1243,12,weather.level);
 if(svg.firstElementChild)old.replaceWith(svg.firstElementChild);
}

/* Phase overview uses the phase monitor's read-only local dashboard snapshots.
   Existing illustration, energy-control commands and entity names stay intact. */
const phaseNames=['L1','L2','L3'];
const numberOrNull=value=>typeof value==='number'&&Number.isFinite(value)?value:null;
const phaseNumber=(v,d=0)=>numberOrNull(v)===null?'—':v.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
const phaseKwh=(v,coverage)=>numberOrNull(v)===null?'— kWh':(coverage<.98?'~ ':'')+phaseNumber(v,2)+' kWh';
let latestPhaseSnapshot={};
function phaseSnapshot(root){
 if(!root.hass?.states)return null;
 const result={};
 for(const phase of phaseNames){
  const entry=root.hass.states['sensor.energiecentrale_'+phase.toLowerCase()+'_fase_overzicht'];
  if(entry)result[phase]=entry.attributes||{};
 }
 return Object.keys(result).length?result:null;
}
function phaseCard(phase,a,x,y,w,h){
 const compact=h<100,imp=numberOrNull(a.in_w),exp=numberOrNull(a.out_w);
 const net=imp===null||exp===null?null:imp-exp,round=net===null?null:Math.round(net);
 const color=round===null?'#90b8cc':round<0?'#62f2a4':round>0?'#ffcd79':'#60d9ff';
 const status=round===null?'Onbekend':round<0?'Terug':round>0?'Afname':'In balans';
 const power=round===null?'— W':phaseNumber(Math.abs(round))+' W';
 const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const t=(xx,yy,label,size,fill,weight=500,anchor='start')=>`<text x="${xx}" y="${yy}" font-family="Arial,sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${safe(label)}</text>`;
 const id='phaseGlass'+phase+(compact?'m':'d');
 return `<g transform="translate(${x} ${y})" data-phase-card="${phase}" role="button" tabindex="0" aria-label="Fase ${phase}, ${status}, ${power}. Open fasehistorie" style="cursor:pointer;touch-action:manipulation">
 <defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#1b4358"/><stop offset=".45" stop-color="#0a2030"/><stop offset=".86" stop-color="#0c2536"/><stop offset="1" stop-color="#173f52"/></linearGradient></defs>
 <rect width="${w}" height="${h}" rx="10" fill="url(#${id})" stroke="#698d9e" stroke-width="1.2"/>
 <path d="M5 ${h-7}Q${w*.22} ${h-15} ${w*.42} ${h-7}T${w-5} ${h-7}" stroke="${color}" stroke-width="2" opacity=".8" fill="none"/>
 ${t(9,compact?17:20,phase,compact?15:19,'#e5f5ff',700)}
 ${t(w-9,compact?17:20,phaseNumber(a.voltage,1)+' V',compact?12:15,'#d7e9f4',600,'end')}
 ${t(9,compact?37:46,status,compact?12:15,color,700)}
 ${t(w-9,compact?37:46,power,compact?15:22,color,700,'end')}
 ${t(9,compact?55:68,'Afname dag',compact?10:12,'#ffc879')}
 ${t(w-9,compact?55:68,phaseKwh(a.in_kwh,a.in_coverage),compact?11:14,'#ffc879',700,'end')}
 ${t(9,compact?70:88,'Terug dag',compact?10:12,'#71eeb0')}
 ${t(w-9,compact?70:88,phaseKwh(a.out_kwh,a.out_coverage),compact?11:14,'#71eeb0',700,'end')}
 </g>`;
}
function enhancePhaseCards(root,fragment,snapshot){
 const lower=fragment.querySelector('#ec-lower-overview'),portrait=fragment.querySelector('#ec-slot-portrait-phases');
 if(!lower&&!portrait)return;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 if(lower){
  svg.innerHTML=phaseNames.map((p,i)=>phaseCard(p,snapshot[p]||{},[22,220,415][i],754,185,105)).join('');
  for(const node of Array.from(svg.children))lower.append(node);
  // Remove only the original three navigation hitboxes, which sat over these tiles.
  for(const rect of fragment.querySelectorAll('rect[data-energy-kind="nav"][data-energy-value="technische-details"]')){
   if([22,220,415].includes(Number(rect.getAttribute('x')))&&Number(rect.getAttribute('width'))===185&&Number(rect.getAttribute('height'))===105)rect.remove();
  }
 }else{
  svg.innerHTML=phaseNames.map((p,i)=>phaseCard(p,snapshot[p]||{},[12,165,318][i],733,150,84)).join('');
  portrait.replaceChildren(...Array.from(svg.children));
 }
 if(!root.__phaseCardHandler){
  root.__phaseCardHandler=e=>{
   const target=e.composedPath?.().find(node=>node?.getAttribute?.('data-phase-card'));
   if(!target||e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
   e.preventDefault();e.stopPropagation();openPhaseHistory(target.getAttribute('data-phase-card'));
  };
  root.addEventListener('click',root.__phaseCardHandler);
  root.addEventListener('keydown',root.__phaseCardHandler);
 }
}
let phaseDialog,phaseChartRequest=0,selectedPhase=null;
function phaseElement(tag,cls,text){
 const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;
}
const phaseSeries=[
 {key:'in_kwh',label:'Afname',color:'#ffbf73'},
 {key:'out_kwh',label:'Teruglevering',color:'#62e5a5'}
];
function phaseChart(rows,period,enabled,zoom,width=800){
 const series=phaseSeries.filter(s=>enabled.has(s.key));
 if(!series.length)return {markup:'<p class="phase-empty">Selecteer afname of teruglevering.</p>',points:[]};
 if(period==='365d'){
  const grouped=new Map();
  for(const r of rows){
   const key=r.time.slice(0,7);if(!grouped.has(key))grouped.set(key,{time:key,in_kwh:null,out_kwh:null});
   const g=grouped.get(key);
   for(const k of ['in_kwh','out_kwh'])if(typeof r[k]==='number')g[k]=(g[k]??0)+r[k];
  }
  rows=Array.from(grouped.values());
 }
 const values=rows.flatMap(r=>series.map(s=>numberOrNull(r[s.key]))).filter(v=>v!==null);
 if(!values.length)return {markup:'<p class="phase-empty">Nog geen meetgegevens voor deze selectie.</p>',points:[]};
 // Fit the Y axis to the selected series; a zero-only series has a small, readable baseline.
 const peak=Math.max(0,...values),target=Math.max(.0001,(peak||.01)*zoom);
 const rawStep=target/4,base=10**Math.floor(Math.log10(rawStep));
 const step=([1,2,2.5,5,10].find(n=>n*base>=rawStep)||10)*base;
 const max=step*4,decimals=Math.min(6,Math.max(0,Math.ceil(-Math.log10(step))+1));
 const w=Math.round(Math.max(320,Math.min(800,width))),h=244,left=w<450?59:66,right=w-17,bottom=204,top=28;
 const x=i=>rows.length===1?(left+right)/2:left+i*(right-left)/(rows.length-1);
 const y=v=>bottom-v/max*(bottom-top);
 const unit=period==='24h'?'kWh / uur':period==='365d'?'kWh / maand':'kWh / dag';
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const ticks=Array.from({length:5},(_,i)=>{const v=i*step,yy=y(v);return '<path d="M'+left+' '+yy+'H'+right+'" stroke="#345467" stroke-width=".7"/><text x="'+(left-7)+'" y="'+(yy+4)+'" text-anchor="end" fill="#b9d8e8" font-size="11">'+phaseNumber(v,decimals)+'</text>'}).join('');
 const labels=rows.map((r,i)=>{
  const every=Math.max(1,Math.ceil((rows.length-1)/(w<450?3:5)));
  if(i!==0&&i!==rows.length-1&&(i%every!==0||rows.length-1-i<every/2))return '';
  const label=period==='24h'?r.time.slice(11,16):period==='365d'?r.time.slice(5,7)+'/'+r.time.slice(2,4):r.time.slice(8,10)+'-'+r.time.slice(5,7);
  const anchor=i===0?'start':i===rows.length-1?'end':'middle';
  return '<text x="'+x(i)+'" y="225" text-anchor="'+anchor+'" fill="#c6e1ef" font-size="11">'+escape(label)+'</text>';
 }).join('');
 const lines=series.map(s=>{
  let active=false,path='',dots='';
  rows.forEach((r,i)=>{
   const v=numberOrNull(r[s.key]);if(v===null){active=false;return}
   const xx=x(i),yy=y(v);
   path+=(active?'L':'M')+xx.toFixed(2)+' '+yy.toFixed(2)+' ';active=true;
   dots+='<circle cx="'+xx+'" cy="'+yy+'" r="'+(rows.length>30?1.8:2.6)+'" fill="'+s.color+'"/>';
  });
  return '<path d="'+path+'" stroke="'+s.color+'" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none" vector-effect="non-scaling-stroke"/>'+dots;
 }).join('');
 const zones=rows.map((r,i)=>{
  const start=i===0?left-7:(x(i-1)+x(i))/2,end=i===rows.length-1?right+7:(x(i)+x(i+1))/2;
  const title=r.time.slice(0,16).replace('T',' ')+' · '+series.map(s=>s.label+': '+phaseNumber(r[s.key],3)+' kWh').join(' · ');
  return '<rect data-phase-point="'+i+'" x="'+start+'" y="'+top+'" width="'+Math.max(1,end-start)+'" height="'+(bottom-top)+'" fill="transparent" style="cursor:crosshair"><title>'+escape(title)+'</title></rect>';
 }).join('');
 const markup='<svg viewBox="0 0 '+w+' '+h+'" width="100%" role="img" aria-label="Lijngrafiek '+escape(series.map(s=>s.label).join(' en '))+' in '+unit+'"><defs><clipPath id="phase-line-clip"><rect x="'+(left-3)+'" y="'+top+'" width="'+(right-left+6)+'" height="'+(bottom-top+3)+'"/></clipPath></defs><text x="'+left+'" y="14" font-size="11" fill="#b9d8e8">'+unit+'</text>'+ticks+labels+'<g clip-path="url(#phase-line-clip)">'+lines+'</g>'+zones+'</svg>';
 return {markup,points:rows,clipped:peak>max};
}
function openPhaseHistory(phase){
 if(!phaseNames.includes(phase))return;
 if(!phaseDialog){
  phaseDialog=phaseElement('dialog','phase-history-dialog');
  const head=phaseElement('header','phase-history-header'),title=phaseElement('h2','phase-history-title'),close=phaseElement('button','phase-history-close','×');
  close.type='button';close.setAttribute('aria-label','Sluiten');close.onclick=()=>phaseDialog.close();head.append(title,close);
  const live=phaseElement('div','phase-history-live'),filters=phaseElement('div','phase-history-filters'),tabs=phaseElement('div','phase-history-periods'),chart=phaseElement('div','phase-history-chart'),detail=phaseElement('p','phase-history-detail'),note=phaseElement('p','phase-history-note');
  detail.setAttribute('aria-live','polite');
  phaseDialog.append(head,live,filters,tabs,chart,detail,note);document.body.append(phaseDialog);
 }
 selectedPhase=phase;
 phaseDialog.querySelector('.phase-history-title').textContent='Netmeting '+phase;
 const a=latestPhaseSnapshot[phase]||{},live=phaseDialog.querySelector('.phase-history-live');
 live.replaceChildren();
 for(const [label,value,color] of [['Afname nu',phaseNumber(a.in_w)+' W','#ffc879'],['Teruglevering nu',phaseNumber(a.out_w)+' W','#71eeb0'],['Afgenomen vandaag',phaseKwh(a.in_kwh,a.in_coverage),'#ffc879'],['Teruggeleverd vandaag',phaseKwh(a.out_kwh,a.out_coverage),'#71eeb0']]){
  const block=phaseElement('div','phase-history-stat');const strong=phaseElement('strong','',value);strong.style.color=color;block.append(phaseElement('span','',label),strong);live.append(block);
 }
 const tabs=phaseDialog.querySelector('.phase-history-periods');tabs.replaceChildren();
 const chart=phaseDialog.querySelector('.phase-history-chart'),note=phaseDialog.querySelector('.phase-history-note'),detail=phaseDialog.querySelector('.phase-history-detail'),filters=phaseDialog.querySelector('.phase-history-filters');
 filters.replaceChildren();
 const enabled=new Set(phaseSeries.map(s=>s.key));
 let rows=null,activePeriod='24h',zoom=1,points=[];
 const selections=phaseElement('div','phase-history-selections'),scale=phaseElement('div','phase-history-scale');
 const scaleStatus=phaseElement('span','phase-scale-status','Auto');
 const makeButton=(txt,aria,action)=>{const b=phaseElement('button','',txt);b.type='button';b.setAttribute('aria-label',aria);b.onclick=action;return b};
 const zoomIn=makeButton('+','Inzoomen op de waarden',()=>{zoom=Math.max(.03125,zoom/2);render()});
 const zoomOut=makeButton('−','Uitzoomen op de waarden',()=>{zoom=Math.min(16,zoom*2);render()});
 const reset=makeButton('Auto','Automatische schaal',()=>{zoom=1;render()});
 const render=()=>{
  zoomIn.disabled=zoom<=.03125||!enabled.size;zoomOut.disabled=zoom>=16||!enabled.size;
  reset.classList.toggle('selected',zoom===1);
  scaleStatus.textContent=zoom===1?'Automatisch':('×'+phaseNumber(1/zoom,2));
  if(rows===null)return;
  const result=phaseChart(rows,activePeriod,enabled,zoom,chart.clientWidth-16);
  chart.innerHTML=result.markup;points=result.points;
  detail.textContent=points.length?(result.clipped?'Sommige waarden vallen buiten de schaal. Kies Auto voor alle waarden.':'Tik op de grafiek voor de exacte waarden.'):'';
 };
 for(const series of phaseSeries){
  const button=makeButton(series.label,series.label+' in grafiek tonen',()=>{
   if(enabled.has(series.key))enabled.delete(series.key);else enabled.add(series.key);
   button.setAttribute('aria-pressed',String(enabled.has(series.key)));zoom=1;render();
  });
  button.className='phase-series-toggle';button.style.setProperty('--series-color',series.color);button.setAttribute('aria-pressed','true');selections.append(button);
 }
 scale.append(phaseElement('span','phase-scale-label','Y-schaal'),zoomIn,zoomOut,reset,scaleStatus);filters.append(selections,scale);
 chart.onclick=e=>{
  const target=e.target.closest?.('[data-phase-point]');if(!target)return;
  const i=Number(target.getAttribute('data-phase-point')),r=points[i];if(!r)return;
  const quantities=phaseSeries.filter(s=>enabled.has(s.key)).map(s=>s.label+': '+phaseNumber(r[s.key],3)+' kWh');
  detail.textContent=r.time.slice(0,16).replace('T',' ')+' · '+quantities.join(' · ');
 };
 const load=async(period)=>{
  const request=++phaseChartRequest;
  for(const b of tabs.children)b.classList.toggle('selected',b.dataset.period===period);
  rows=null;points=[];activePeriod=period;zoom=1;render();chart.textContent='Historie laden…';note.textContent='';detail.textContent='';
  try{
   const response=await fetch('./api/phase_history?phase='+encodeURIComponent(phase)+'&period='+encodeURIComponent(period),{cache:'no-store'});
   if(!response.ok)throw Error('Historie niet beschikbaar');
   const data=await response.json();if(request!==phaseChartRequest||selectedPhase!==phase)return;
   rows=Array.isArray(data.rows)?data.rows:[];render();
   const sum=k=>{const values=rows.map(r=>numberOrNull(r[k])).filter(v=>v!==null);return values.length?values.reduce((a,b)=>a+b,0):null};
   const partial=rows.some(r=>r.in_coverage<.98||r.out_coverage<.98);
   note.textContent='Afname: '+phaseNumber(sum('in_kwh'),2)+' kWh · Terug: '+phaseNumber(sum('out_kwh'),2)+' kWh'+(partial?' · Periode bevat ontbrekende meetgegevens.':'')+' · ~ = onvolledige dag.';
  }catch{if(request===phaseChartRequest){rows=null;points=[];chart.textContent='Historie tijdelijk niet beschikbaar.'}}
 };
 for(const [label,period] of [['24 uur','24h'],['7 dagen','7d'],['30 dagen','30d'],['1 jaar','365d']]){
  const b=phaseElement('button','',label);b.type='button';b.dataset.period=period;b.onclick=()=>load(period);tabs.append(b);
 }
 if(!phaseDialog.open)phaseDialog.showModal();load('24h');
}
export function patchMarkup(root,markup){
  const weather=forecastSymbol(root);
  const phases=markup.includes('id="ec-lower-overview"')||markup.includes('id="ec-slot-portrait-phases"')?phaseSnapshot(root):null;
  const phaseKey=phases?JSON.stringify(phases):'';
  if(phases)latestPhaseSnapshot=phases;
  const weatherKey=weather?weather.condition+':'+weather.level:'fallback';
  if(root.__lastMarkup===markup&&root.__lastWeatherSymbol===weatherKey&&root.__lastPhaseSnapshot===phaseKey)return;
  // Parsing off-screen does not create rendered layers. The visible SVG stays in place.
  const template=document.createElement('template');template.innerHTML=markup;
  if(root.id==='energy-header'&&markup.includes('id="wpRain44"'))replaceWeatherSymbol(template.content,weather);
  if(phases)enhancePhaseCards(root,template.content,phases);
  patchChildren(root,template.content,root.__energyStaticLayers);root.__lastMarkup=markup;root.__lastWeatherSymbol=weatherKey;root.__lastPhaseSnapshot=phaseKey;
}
export function suspendAnimations(root,suspended){
  for(const svg of root.querySelectorAll('svg')){
    if(suspended)svg.pauseAnimations?.();else svg.unpauseAnimations?.();
  }
  root.classList.toggle('animations-suspended',suspended);
}

/* Full-width overview fit for the standalone Energiecentrale.
   The section transform includes its HTML controls and SVG hit targets, so
   their coordinates stay aligned. No ongoing timer or network call. */
function initializeOverviewFit(){
  const section=document.getElementById('energiecentrale');
  if(!section)return;
  const header=document.getElementById('energy-header');
  const bar=document.getElementById('quickbar');
  const footer=document.getElementById('dashboard-status');
  const desktop=window.matchMedia('(min-width:851px) and (orientation:landscape)');
  let frame=0;
  const update=()=>{
    frame=0;
    if(!desktop.matches||section.hidden||!section.offsetHeight){
      section.style.removeProperty('--energy-vertical-scale');
      section.style.removeProperty('--energy-fit-cut');
      return;
    }
    const height=section.offsetHeight;
    const crop=section.clientWidth*(71/1672);
    const visible=Math.max(1,height-crop);
    const outerHeight=element=>{
      if(!element)return 0;
      const style=getComputedStyle(element);
      return element.offsetHeight+(parseFloat(style.marginTop)||0)+(parseFloat(style.marginBottom)||0);
    };
    const top=section.getBoundingClientRect().top+window.scrollY;
    const available=Math.max(1,window.innerHeight-top-outerHeight(bar)-outerHeight(footer)-4);
    // Extremely short windows can still scroll, rather than flattening controls.
    const scale=Math.min(1,Math.max(.78,available/visible));
    const scaleValue=scale.toFixed(5);
    const cutValue=(visible*(1-scale)).toFixed(2)+'px';
    if(section.style.getPropertyValue('--energy-vertical-scale')!==scaleValue)
      section.style.setProperty('--energy-vertical-scale',scaleValue);
    if(section.style.getPropertyValue('--energy-fit-cut')!==cutValue)
      section.style.setProperty('--energy-fit-cut',cutValue);
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  if(typeof ResizeObserver==='function'){
    const observer=new ResizeObserver(schedule);
    for(const element of [section,header,bar,footer])if(element)observer.observe(element);
  }
  window.addEventListener('resize',schedule,{passive:true});
  schedule();
}
if(typeof document!=='undefined')initializeOverviewFit();
