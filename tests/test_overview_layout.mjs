import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../energiecentrale/web/drawing.js',import.meta.url));
const {overview}=await import('data:text/javascript;base64,'+source.toString('base64'));
function render(width,height){
 globalThis.window={innerWidth:width,innerHeight:height};
 const root={addEventListener(){}};
 const markup=overview.call(root,{}, {states:{},config:{time_zone:'Europe/Amsterdam'},callApi:async()=>[],callWS:async()=>({response:{}})});
 return {markup,root};
}
for(const [width,height] of [[1512,850],[1024,600],[360,780]]){
 const {markup,root}=render(width,height);
 const box=markup.match(/viewBox="0 (\d+) (\d+) (\d+)"/);
 assert.ok(box);
 const portrait=Number(box[2])===480;
 if(portrait){
  assert.ok(Number(box[3])>=1402);
  assert.match(markup,/id="ec-portrait-lower" transform="translate\(0 \d+\)"/);
 }else{
  const match=markup.match(/id="ec-lower-overview" transform="translate\(0 (\d+)\)"/);
  assert.ok(match);
  const extra=Number(match[1]);
  assert.equal(Number(box[3]),879+extra);
  assert.ok(extra<=150,'Bediening is compacter dan versie 2.0.5');
  assert.ok(markup.includes('y="'+(876+extra)+'"'));
  const layer=root.__energyStaticLayers.get('landscape-background-'+extra);
  assert.ok(layer.includes('ecUpperArt')&&layer.includes('ecLowerArt'));
 }
}
console.log('Overzicht: ruimte voor accubediening op 1512px, 1024px en 360px.');
