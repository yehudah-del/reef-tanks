// node tools/check_octo.mjs. The viewer's dependency-free motion file is
// an ES module even though the package also contains CommonJS tools.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const code=await readFile(new URL('../src/octoPush.js',import.meta.url));
const {crawl}=await import('data:text/javascript;base64,'+code.toString('base64'));

function run(options, fps, seconds) {
  const model=crawl(options);
  const body={K:{len:.8},pos:{set(x,y,z){Object.assign(this,{x,y,z});}}};
  const floor={ground:()=>0};
  const phases=new Set(), working=new Set();
  let travel=0, last, held=0, peak=0;
  for(let frame=0;frame<fps*seconds;frame++) {
    model.advance(body,1/fps,floor);
    const {x,z}=body.pos;
    assert(Math.hypot(x,z)<2.5, 'outside stage');
    if(last) travel+=Math.hypot(x-last.x,z-last.z);
    last={x,z};
    for(const a of model.arms) {
      phases.add(a.state);
      if(a.force>0) {
        assert(a.pins.length>0);
        working.add(a.i);
      }
      if(a.state==='push' && options.adhesion!==false) {
        assert.equal(a.pins.length,3);
        held++;
      }
      for(let j=0;j<a.points.length;j++) {
        const p=a.points[j];
        assert(Number.isFinite(p.x+p.lift+p.z) && p.lift>=0);
        if(model.planted(a.i,j) && a.state==='push') {
          const pin=a.pins[j-8];
          assert.equal(p.x,pin.x);assert.equal(p.z,pin.z);assert.equal(p.lift,0);
        }
        if(p.previous) peak=Math.max(peak,Math.hypot(p.previous.x-p.x,
          p.previous.z-p.z,p.previous.lift-p.lift)*fps);
        p.previous={x:p.x,z:p.z,lift:p.lift};
      }
    }
  }
  assert(peak<1.7,'arm recoiled too quickly '+peak);
  for(const state of ['shorten','settle','push','peel','recover']) assert(phases.has(state));
  return {travel,held,working:[...working],x:last.x,z:last.z,peak};
}

const dry=run({single:true,adhesion:false},90,4);
assert.equal(dry.travel,0);
const one=run({single:true},90,4);
assert.deepEqual(one.working,[7]);
assert(one.travel>.05 && one.travel<.2);
console.log('One stroke (metres), grip on/off',one.travel,dry.travel);
const multi=run({},30,60);
assert(multi.working.length>=2 && multi.held>0 && multi.travel>1);
for(const hz of [25,60]) {
  const again=run({},hz,60);
  assert(Math.hypot(again.x-multi.x,again.z-multi.z)<1e-6);
}
console.log('60 s at 25/30/60 Hz',multi);
