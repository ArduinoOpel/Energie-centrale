// The single overview slider always follows the confirmed battery mode.
// It never writes to the other direction's register.
const valid=s=>s&&s.state!==''&&!['unknown','unavailable'].includes(s.state);
const modes=['auto','charge','discharge','standby'];
export function confirmedMode(states,suffix){
 const mode=states['select.'+suffix+'_modus'];
 if(valid(mode)&&modes.includes(mode.state))return mode.state;
 const auto=states['binary_sensor.'+suffix+'_auto'];
 const force=states['select.'+suffix+'_force_mode'];
 if(auto?.state==='on')return 'auto';
 if(auto?.state==='off'&&valid(force)&&modes.includes(force.state))return force.state;
 return null;
}
export function manualSelection(states,suffix,mode=confirmedMode(states,suffix)){
 if(!['charge','discharge'].includes(mode))return {mode,id:null,label:'Vermogen',value:null};
 const id='number.'+suffix+'_manual_'+mode+'_power',state=states[id];
 const v=valid(state)?Number(state.state):NaN;
 return {mode,id,label:mode==='charge'?'Laadvermogen':'Ontlaadvermogen',
         value:Number.isFinite(v)&&v>=50&&v<=2500&&v%50===0?v:null};
}
export function sliderCommand(states,suffix,editingId,value){
 const current=manualSelection(states,suffix);
 if(!editingId||current.id!==editingId||current.value===null||!Number.isFinite(value)||value<50||value>2500||value%50!==0)return null;
 return {entity_id:editingId,value};
}
