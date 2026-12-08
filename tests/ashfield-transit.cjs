const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('events/christmas/ashfield-transit.js', 'utf8');
let menu, frame, dialog, now = 0, week = 0, starts = 0;
const store = new Map();
const canvas = new Proxy({}, {get: (_, key) => key === 'createLinearGradient'
  ? () => ({addColorStop() {}}) : () => {}});
function element(tag) {
  const el = {style:{}, clientWidth:800, clientHeight:500, append(){}, setAttribute(){},
    addEventListener(){}, showModal(){ this.open = true; }, remove(){ this.open = false; },
    getContext(){ return canvas; }};
  if (tag === 'dialog') dialog = el;
  return el;
}
const state = {started:true};
const runtime = {window:{SPARE_ROOM_CHRISTMAS:{enabled:true}, SpareRoomWinterWeek:()=>week,
    matchMedia:()=>({matches:false})},
  localStorage:{getItem:k=>store.get(k), setItem:(k,v)=>store.set(k,v)},
  performance:{now:()=>now}, requestAnimationFrame:fn=>{frame=fn;},
  document:{body:element('body'),createElement:element}, s:state, save(){}, close(){},
  titleScreen(){}, modal:(name,text,choices)=>{menu={name,choices};},
  targets:()=>[{name:'Childhood photograph',p:[0,1,0]}, {name:'Cassette tape',p:[1,1,0]},
    {id:'deep-station-archive',p:[2,-3,0]}]};
vm.runInNewContext(source, runtime);
const depart = () => runtime.window.ashfieldFirstDeparture(()=>starts++);
depart();
assert.equal(starts,1);
week = 1;
depart();
assert.equal(menu.name,'Ashfield Transit');
menu.choices[1][1]();
assert.match(menu.name,/23:16/);
menu.choices[0][1]();
assert.equal(dialog.open,true);
for (now of [3000,8000,19000,24000,27999]) frame(now);
assert.equal(starts,1);
frame(28000);
assert.equal(dialog.open,false);
assert.equal(starts,2);
depart();
assert.equal(starts,3);
for (let index=0;index<3;index++) {
  const options=runtime.targets();
  assert.equal(options.filter(o=>o.id?.startsWith('ashfield-stub')).length,index+1);
  options.find(o=>o.id==='ashfield-stub-'+index).fn();
  assert.equal(state.returnRecord,index+1);
}
week=0;
assert.equal(runtime.targets().length,3);
console.log('PASS: seasonal gate, platform detour, full first ride, returning profile and three optional records');
