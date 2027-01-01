// Baron, Red Sea, 47–53s: mantle rises before the last tips leave,
// a steep first stroke flattens into glides. Timing and distances are
// estimates. The viewer floor is open sand, with no reef obstacles.
import {crawl} from './octoPush.js';
const mix=(a,b,t)=>a+(b-a)*t;
function ease(a,b,t) {
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

function crossing(f,trip) {
  const {x,z}=f.pos, yaw=f.yaw;
  const inward=Math.atan2(z,-x), turn=wrap(inward-yaw);
  const bearing=inward-.23*Math.sin(turn)+.23*Math.sin(2.4*trip);
  const distance=Math.hypot(x,z)+1.32;
  const end={x:x+distance*Math.cos(bearing),z:z-distance*Math.sin(bearing),
    yaw:yaw+wrap(bearing-yaw)+.32*Math.cos(1.7*trip)};
  // The inside arm group folds into the turn. On the outside,
  // the water trails the arm tips farther across the landing site.
  end.bank=Math.sin(bearing-end.yaw)*2.2+.29*Math.sin(yaw-end.yaw);
  const jets=[.34,1.36,2.25,3.43,4.44];
  const power=[.93,1,.88,.95,.61];
  return {time:0,start:{x,z,yaw},end,ground:f.pos.clone(),jets,power,wave:new Float32Array(20),
    rate:1+.075*Math.sin(trip*2.1),height:.80+.09*Math.cos(1.4*trip)};
}

// Integrate a finite jet against linear drag. Speed builds during
// ejection, then decays through the refill. A second pulse can arrive
// before the previous one has dissipated. Normalize by the runout at
// braking so the foot targets remain in the same world coordinates.
function travel(t,duration,drag) {
  if(t<=0) return 0;
  const active=Math.min(t,duration);
  return (active-(1-Math.exp(-drag*active))*Math.exp(-drag*(t-active))/drag)/duration;
}

function swim(f,b,dt) {
  const t=b.time, a=b.start, e=b.end;
  let squeeze=0, stroke=0, total=0;
  for(let i=0;i<b.jets.length;i++){
    const u=t-b.jets[i], w=b.power[i];
    // Expel water quickly, refill over the rest of the glide.
    squeeze+=w*ease(0,.29,u)*ease(.94,.29,u);
    const duration=.24+.09*w, drag=1.52+.37*(1-w);
    // The first jet spends more thrust on clearing the substrate.
    const horizontal=i ? w : .60*w;
    stroke+=horizontal*travel(u,duration,drag);
    total+=horizontal*travel(6.65-b.jets[i],duration,drag);
  }
  // Each section feels the preceding section accelerate, with a
  // delay through the muscle and entrained water.
  b.wave[0]=squeeze;
  for(let j=1;j<b.wave.length;j++)
    b.wave[j]=mix(b.wave[j],b.wave[j-1],1-Math.exp(-dt/.043));
  const u=Math.min(1,stroke/total), v=1-u;
  // Curved course with a short takeoff tangent, then coast to rest.
  const lead=.88*u*v*v, tail=.92*v*u*u;
  const d=.55*u+.45*u*u*(3-2*u);
  const p=f.pos;
  p.x=mix(a.x,e.x,d)+lead*Math.cos(a.yaw)-tail*Math.cos(e.yaw);
  p.z=mix(a.z,e.z,d)-lead*Math.sin(a.yaw)+tail*Math.sin(e.yaw);
  const lift=.64*travel(t-.34,.37,2.05)+.36*travel(t-1.36,.35,2.4);
  const fall=.56*ease(4.28,6.66,t)+.44*ease(5.72,7.32,t);
  p.y=mix(a.y,e.y,d)+b.height*lift*(1-fall);
  f.yaw=mix(a.yaw,e.yaw,ease(.55,3.1,t)) + .16*Math.sin(Math.PI*u);
  b.drag=.12*Math.sin(a.yaw-e.yaw)*(ease(.55,3.1,t)-ease(1.25,3.8,t));
  b.air=ease(.14,1.5,t)*ease(7.55,5.55,t);
  b.packed=ease(.47,1.96,t)*ease(6.42,4.94,t);
  b.fan=ease(4.74,6.31,t)*ease(7.56,6.40,t);
  const climb=ease(2.42,.51,t);
  f.pitch=mix(f.pitch,.018+.66*climb+.037*squeeze+.68*b.fan,b.air);
  f.bo=mix(f.bo,-.045-.19*climb-.80*b.fan+.052*(squeeze-b.wave[11]),ease(0,.78,t)*ease(7.32,5.88,t));
  f.g=1-b.air; f.sq=squeeze;
  f.md=t<1.5?'lift':t<5?'swim':'touchdown';
}

export function traveller(early=false) {
  let walk=crawl(), wait=early?1.65:11, trip=0;
  return {
    flightMode:true,
    crawlRate:.48,
    get arms(){return walk.arms;},
    sample:(i,j)=>walk.sample(i,j),
    planted:(i,j)=>walk.planted(i,j),
    advance(f,dt,h) {
      const launch=f.fr>.9;
      f.fr=0;
      if(!this.flight) {
        // Finish the current push without committing a new grip before departure.
        walk.advance(f,dt*this.crawlRate,h,trip>0 && wait<2.7);
        wait-=dt;
        f.md='crawl';
        if(wait>0&&!launch) return;
        this.flight=crossing(f,++trip);
        this.flight.start.y=f.pos.y;
        const e=this.flight.end;
        e.y=h.ground(e.x,e.z)+.107*f.K.len;
      }
      const b=this.flight;
      b.time+=dt*b.rate;
      // Change the support pattern only while every arm is streaming
      // free. No sucker remains attached to the old patch of floor.
      if(!b.arriving && b.time>=3.5) {
        b.arriving=true;
        walk=crawl({origin:b.end,seed:391+trip*173});
        if(f.arm) f.arm.contact=null;
      }
      walk.advance(f,0,h);
      b.ground.copy(f.pos); b.pitch=f.pitch; b.yaw=f.yaw;
      if(b.time>=7.65) {
        this.flight=null;
        f.md='crawl';
        wait=11+2.5*Math.sin(1.8*trip);
      } else swim(f,b,dt);
    }
  };
}
