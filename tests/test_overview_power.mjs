import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../energiecentrale/web/overview_power.js',import.meta.url));
const {confirmedMode,manualSelection,sliderCommand}=await import('data:text/javascript;base64,'+source.toString('base64'));
const suffix='energie_balans_fase_2';
const mode='select.'+suffix+'_modus';
const charge='number.'+suffix+'_manual_charge_power',discharge='number.'+suffix+'_manual_discharge_power';
const states={[mode]:{state:'charge'},[charge]:{state:'1500'},[discharge]:{state:'2500'}};
assert.equal(confirmedMode(states,suffix),'charge');
assert.deepEqual(manualSelection(states,suffix),{mode:'charge',id:charge,label:'Laadvermogen',value:1500});
assert.deepEqual(sliderCommand(states,suffix,charge,1750),{entity_id:charge,value:1750});
states[mode].state='discharge';
assert.equal(manualSelection(states,suffix).value,2500);
assert.deepEqual(sliderCommand(states,suffix,discharge,2000),{entity_id:discharge,value:2000});
assert.equal(sliderCommand(states,suffix,charge,1750),null);
for(const value of ['auto','standby']){
 states[mode].state=value;
 assert.equal(manualSelection(states,suffix).id,null);
 assert.equal(sliderCommand(states,suffix,discharge,2000),null);
}
states[mode].state='charge';
assert.equal(sliderCommand(states,suffix,charge,1751),null);
console.log('Vermogensschuif volgt de gekozen richting en schrijft nooit naar de andere instelling.');
