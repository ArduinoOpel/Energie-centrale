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
/* Rain conditions render the cloud directly inside the weather-symbol group.
   A dry cloudy condition instead nests its cloud in a translated group.
   If a rain forecast has no quantitative data (or the amount is rounded to
   zero), show the default three drops rather than silently showing dry weather. */
function completeRainSymbol(fragment){
  const defs=fragment.querySelector('#wpRain44')?.parentElement;
  if(!defs)return;
  const icon=defs.parentElement;
  if(!icon||icon.localName!=='g'||icon.children.length!==4)return;
  const cloud=Array.from(icon.children).find(node=>node.localName==='path'&&node.getAttribute('fill')==='url(#wpCloud44)');
  if(!cloud)return;
  const ns='http://www.w3.org/2000/svg';
  [5,20,35].forEach((cx,i)=>{
    const g=document.createElementNS(ns,'g');
    g.setAttribute('transform','translate('+cx+' '+(29+i%2*.9)+') scale(.9)');
    const drop=document.createElementNS(ns,'path');
    drop.setAttribute('d','M0 0Q-3.5 5 -2.7 7.3Q0 11 2.7 7.3Q3.5 5 0 0Z');
    drop.setAttribute('fill','url(#wpRain44)');
    drop.setAttribute('stroke','#a8e8ff');
    drop.setAttribute('stroke-width','.35');
    g.append(drop);icon.append(g);
  });
}
export function patchMarkup(root,markup){
  if(root.__lastMarkup===markup)return;
  // Parsing off-screen does not create rendered layers. The visible SVG stays in place.
  const template=document.createElement('template');template.innerHTML=markup;
  if(markup.includes('id="wpRain44"'))completeRainSymbol(template.content);
  patchChildren(root,template.content,root.__energyStaticLayers);root.__lastMarkup=markup;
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
