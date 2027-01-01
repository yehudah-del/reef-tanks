// node tools/check_octo_contacts.mjs — run the viewer's own arm and floor
// updates without drawing 1,800 frames. Inspect the same cubic curves as
// the vertex shader. Widths are conservative estimates, not triangle tests.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {serve} from './serve.mjs';

// Add --swim to test repeated flights, landings and resumed grips.
const swim=process.argv.includes('--swim');
const server=await serve(0);
let browser;
try {
  browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:480,height:320}});
  await page.goto('http://127.0.0.1:'+server.address().port+'/big.html?kind=octo&orbit=1');
  await page.waitForFunction(()=>window.ten?.isReady(),null,{timeout:120000});
  const result=await page.evaluate(async(swim)=>{
    ten.renderer.setAnimationLoop(null);
    const {crawl}=await import('/src/octoPush.js');
    const f=BIGS.all[0], far=new ten.THREE.Vector3(0,90,0);
    f.capture=swim ? (await import('/src/octoFlight.js')).traveller(true) : crawl();
    let flights=0,landings=0,high=0,airborne=false;
    f.arm=null;
    const widths=[39,33,29,28.5,26.6,23.9,22.3,20.2,18.7,17.1,14.7,13,11.5,9.8,8.6,7,5.4,4.4,3.1,2.2];
    const rows=Array.from({length:8},()=>new Float32Array(40*4));
    let rootFlip=0, folded=0, bellyDepth=0;
    let shift=0, variation=0, previousReach, lastHead, beforeLaunch=0;
    const loaded=new Set();
    let rootRadius=0, duration=0, landingSlip=0;
    // Compare actual path length along each arm, independent of
    // foreshortening in the camera or folding at the tip.
    const lengths=Array.from({length:20},()=>new Float32Array(8));
    let openingChange=0,openingFrames=0;
    const patches=new Map(), tips=new Set();
    let peakTip=0, peakArm=0, previous;
    const supported=new Set(), settled=new Set();
    let slip=0, held=0, deep=0, worst=1, worstFrame=0;
    for(let frame=0;frame<(swim?2400:1800);frame++) {
      BIGS.step(1/30,far);
      const flying=!!f.capture.flight;
      if(flying&&!airborne) flights++;
      if(!flying&&airborne) {
        landings++;
        if(tips.size!==8) throw Error('incomplete landing');
        patches.clear(); tips.clear();
        if(duration<7 || duration>8.5) throw Error('unexpected swim duration '+duration);
        duration=0;
      }
      if(flying) duration+=1/30;
      airborne=flying;
      high=Math.max(high,f.pos.y-BIGS.gnd(f.pos.x,f.pos.z));
      const c=f.arm.c, tex=f.U.uN.value.image.data;
      // Test the displacement sent to the skin, in floor axes.
      // A vertical clearance lift alone cannot count as weight transfer.
      if(!flying) {
        const offset=f.U.uRest.value.clone().applyQuaternion(f.m.quaternion);
        // A second shove on top of the physical push used to make
        // the eyes surge before the first jet. Measure the full path,
        // since a back-and-forth lurch would give a small net change.
        if(swim && !flights) {
          const head=f.pos.clone().addScaledVector(offset,.57*f.K.len);
          if(lastHead) beforeLaunch+=head.distanceTo(lastHead);
          lastHead=head;
        }
        for(const arm of f.capture.arms) if(arm.force>.15) {
          const travel=f.K.len*Math.hypot(offset.x,offset.z);
          shift=Math.max(shift,travel);
          if(travel>.008) loaded.add(arm.i);
        }
      }
      // Compare footprints in the animal's own frame. Turning an
      // identical pose to a new compass heading would score zero.
      if(flying && f.capture.flight.time>7.5 && previousReach?.trip!==flights) {
        const reach=[];
        for(let i=0;i<8;i++) {
          const n=60*i+57, dx=c[n]-f.pos.x, dz=c[n+2]-f.pos.z;
          reach.push(dx*Math.cos(f.yaw)-dz*Math.sin(f.yaw),dx*Math.sin(f.yaw)+dz*Math.cos(f.yaw));
        }
        if(previousReach) variation=Math.max(variation,Math.hypot(...reach.map((v,k)=>v-previousReach.reach[k]))/Math.sqrt(8));
        previousReach={trip:flights,reach};
      }
      if(!tex.every(Number.isFinite)) throw Error('invalid arm at frame '+frame);
      // The inner edge of the web stays inside the head in model
      // space, including the frames when the tips first touch sand.
      if(flying) for(let a=0;a<8;a++) {
        const n=40*a*4;
        const lift=f.U.uRest.value;
        const distance=Math.hypot(tex[n]-.17-.57*lift.x,tex[n+1]-.57*lift.y,tex[n+2]-.57*lift.z);
        rootRadius=Math.max(rootRadius,distance);
        if(distance>.085) throw Error('detached arm '+a+' at frame '+frame);
      }
      // 20 frames at 30 Hz. The old interpolation shortened a
      // trailing arm then stretched it 25 cm as it swung under.
      const t=f.capture.flight?.time;
      if(t>=4.05 && t<=6.15) {
        const past=lengths[openingFrames%lengths.length];
        for(let a=0;a<8;a++) {
          let length=0;
          for(let n=60*a+3;n<60*(a+1);n+=3)
            length+=Math.hypot(c[n]-c[n-3],c[n+1]-c[n-2],c[n+2]-c[n-1]);
          if(openingFrames>=lengths.length)
            openingChange=Math.max(openingChange,Math.abs(length-past[a]));
          past[a]=length;
        }
        openingFrames++;
      } else openingFrames=0;
      // Track each sucker against the sand independently of the
      // solver's own grip flags. A moving target can still report zero
      // error relative to itself while sliding along the bottom.
      if(f.md==='touchdown') for(let a=0;a<8;a++) for(let j=7;j<20;j++) {
        const n=3*(20*a+j), x=c[n], z=c[n+2];
        const radius=widths[j]*.001*f.U.uC2.value.w*f.K.len;
        if(c[n+1]-BIGS.gnd(x,z)>.94*radius+.003) continue;
        if(j===19) tips.add(a);
        if(!patches.has(n)) patches.set(n,[x,z]);
        const [px,pz]=patches.get(n);
        landingSlip=Math.max(landingSlip,Math.hypot(x-px,z-pz));
      }
      // Check the positions sent to the skin, after all collision passes.
      if(previous&&!flying) for(let i=0;i<160;i++) {
        const n=3*i;
        const speed=30*Math.hypot(c[n]-previous[n],c[n+1]-previous[n+1],c[n+2]-previous[n+2]);
        if(i%20===19) peakTip=Math.max(peakTip,speed);
        peakArm=Math.max(peakArm,speed);
      }
      // Compare the rendered curve with its unloaded path. Check for
      // an arch and a subsequent release on the same loose section.
      if(!flying) for(let i=0;i<160;i++) {
        const j=i%20, a=Math.floor(i/20);
        if(j<11) continue;
        const y=3*i+1;
        const rise=c[y]-f.arm.contact.previous[y];
        if(rise>.009 && c[y-3]>f.arm.contact.previous[y-3]+.003 &&
          j<19 && c[y+3]>f.arm.contact.previous[y+3]+.003) supported.add(i);
        if(supported.has(i) && rise<.001) settled.add(a);
      }
      previous=c.slice();
      if(f.U.uCl.value!==0 || (!flying && f.U.uCo.value.x!==0)) throw Error('unexpected crawl colour change');
      for(const arm of f.capture.arms) {
        const a=arm.i, row=rows[a];
        if(!flying) arm.pins.forEach((pin,k)=>{
          const back=new ten.THREE.Vector3().fromArray(tex,a*160+80+4*(8+k)).applyQuaternion(f.m.quaternion);
          if(back.y<0) throw Error('gripping suckers rolled upward at frame '+frame);
          const n=(20*a+8+k)*3;
          slip=Math.max(slip,Math.hypot(c[n]-pin.x,c[n+2]-pin.z));
          held++;
        });
        // The shared web intentionally joins the eight bases.
        for(let p=0;p<40;p++) {
          const j=6+Math.floor(p/3), t=(p%3)/3, end=20*a+19;
          const n=20*a+j, m=Math.min(end,n+1);
          for(let axis=0;axis<3;axis++) {
            const x=c[3*n+axis], y=c[3*m+axis];
            const u=.5*(y-c[3*(n-1)+axis]);
            const v=.5*(c[3*Math.min(end,m+1)+axis]-x);
            row[4*p+axis]=x+t*(u+t*(3*(y-x)-2*u-v+t*(2*(x-y)+u+v)));
          }
          const width=k=>widths[k]*tex[4*(40*a+k)+3];
          row[4*p+3]=.001*f.K.len*f.U.uC2.value.w*1.17*
            ((1-t)*width(j)+t*width(Math.min(19,j+1)));
        }
      }
      // Check the direction of the skin as well as its axis. At a
      // reversal two neighboring rows of suckers can swap sides.
      // Also check the thick underside of the mantle at x=.35 in
      // model space, including breathing, bend, sway and support.
      const bend=f.U.uB.value, rest=f.U.uRest.value, ch=f.U.uC2.value;
      const gb=Math.min(1,Math.max(0,-bend.x/1.5)), pivot=.225-.017*gb;
      const angle=bend.x+.10*ch.y, size=1+bend.y+.07*gb;
      const dx=.35-pivot-.015*gb-Math.min(0,bend.y)*.06875;
      const dy=.012-.003*1.095*size;
      const bx=pivot+Math.cos(angle)*dx-Math.sin(angle)*dy+rest.x;
      const by=-.012+Math.sin(angle)*dx+Math.cos(angle)*dy+rest.y;
      const u=.115/.195;
      const bz=bend.w*.075*u*u*(3-2*u)+rest.z;
      for(let a=0;a<8;a++) {
        const start=a*160;
        for(let n=start+80;n<start+88;n+=4) {
          const dot=tex[n]*tex[n+4]+tex[n+1]*tex[n+5]+tex[n+2]*tex[n+6];
          if(dot<0) rootFlip++;
        }
        const row=rows[a];
        for(let ring=6;ring<20;ring++) {
          const n=start+4*ring;
          const d=Math.hypot(tex[n]-bx,tex[n+1]-by,tex[n+2]-bz);
          bellyDepth=Math.max(bellyDepth,(.094*1.095*size-d)*f.K.len);
        }
        for(let i=0;i<row.length;i+=4) {
          // Segments from one arm can intersect too. Leave space
          // for a normal continuous bend of three rings.
          for(let j=i+36;j<row.length;j+=4) {
            const x=row[i]-row[j],y=row[i+1]-row[j+1],z=row[i+2]-row[j+2];
            const gap=row[i+3]+row[j+3];
            if(x*x+y*y+z*z<.49*gap*gap) folded++;
          }
        }
      }
      let ratio=1;
      for(let a=0;a<8;a++) for(let b=0;b<a;b++) {
        const u=rows[a],v=rows[b];
        for(let i=0;i<u.length;i+=4) for(let j=0;j<v.length;j+=4) {
          const x=u[i]-v[j], y=u[i+1]-v[j+1], z=u[i+2]-v[j+2];
          const d=u[i+3]+v[j+3], d2=x*x+y*y+z*z;
          if(d2<d*d) ratio=Math.min(ratio,Math.sqrt(d2)/d);
        }
      }
      if(ratio<.75) deep++;
      if(ratio<worst) { worst=ratio; worstFrame=frame; }
    }
    return {beforeLaunch,shift,variation,loaded:loaded.size,rootFlip,folded,bellyDepth,flights,landings,openingChange,landingSlip,rootRadius,high,held,slip,deep,worst,worstFrame,peakTip,peakArm,settled:settled.size};
  },swim);
  console.log(result);
  assert(result.loaded>=2 && result.shift<.05,'missing or excessive weight transfer');
  if(swim) assert(result.beforeLaunch<.03,'head surged before the first jet');
  if(swim) assert(result.variation>.02,'repeated identical landing footprint');
  if(swim) assert(result.flights>=3 && result.landings>=3 && result.high>.7,'missing swim or landing');
  if(swim) assert(result.openingChange>0 && result.openingChange<.13,'arms telescoping while opening');
  assert(result.landingSlip<.001,'sliding on touchdown');
  assert(result.held>0 && result.slip<1e-6,'loaded patch moved');
  assert(result.settled>=2,'loose arms should rise and settle after crossings');
  assert(result.rootFlip===0,'skin flipped at the base of an arm');
  assert(result.folded===0,'arm folded through itself');
  assert(result.bellyDepth<.002,'arm passed into the mantle');
  assert(result.deep===0,'deep arm intersection');
  assert(result.peakTip<.5 && result.peakArm<1.6,'sudden recoil after contact');
} finally {
  await browser?.close();
  server.close();
}
