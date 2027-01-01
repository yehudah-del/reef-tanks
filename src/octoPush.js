// Crawl on the Asset Viewer floor. See Levy, Flash & Hochner (2015)
// doi:10.1016/j.cub.2015.02.064 and Hooper doi:10.1016/j.cub.2015.02.066.
// The motor sequence is based on the studies. Rates, compliance and drag
// are model parameters, not forces measured in a live animal.
const step = 1/90, grip = 8, count = 20;
function ease(u) {
  u=Math.max(0,Math.min(1,u));
  return u*u*(3-2*u);
}
const wrap = a => Math.atan2(Math.sin(a),Math.cos(a));
// Uneven sectors measured near the 8th sample in Movie S2, frames
// 0, 44 and 75. The sectors guide free reaches, not the body path.
const spread = [-2.41,-2.06,-1.72,-.96,.14,1.18,1.61,2.29];
// Approximate tangent samples from the first underside frame. They
// initialise the chain once. No pose is replayed or restored later.
const start = [
  [-2.23,-2.42,-2.58,-2.74,-2.86,-2.35],
  [-1.78,-2.02,-2.42,-2.94,-3.02,-2.84],
  [-1.03,-.97,-.90,-.90,-1.11,-.69],
  [-.30,-.38,-.36,.71,1.39,2.75],
  [.43,.89,-.09,.13,1.31,3.35],
  [1.52,1.54,1.54,.61,-.13,-1.88],
  [1.98,1.76,1.60,1.70,1.79,2.47],
  [2.19,2.17,2.26,2.56,2.50,2.15]
];
const lengths = [.50,.56,.48,.66,.67,.49,.63,.86];
function arm(i) {
  return {i, points:Array.from({length:count},()=>({x:0,z:0,lift:0,vx:0,vz:0})),
    state:'free',time:0,duration:1,wait:0,reach:-10,curl:0,
    angle:start[i][0],target:start[i][0],length:lengths[i]/19,
    contraction:1,force:0,pins:[]};
}

// The neural command is a change of resting length. Only a load-bearing
// patch of suckers can convert the length error into a reaction on the body.
export function crawl({single=false, adhesion=true, seed=391, origin}={}) {
  const random = () => (seed=seed*16807%2147483647)/2147483647;
  const arms=Array.from({length:8},(_,i)=>arm(i));
  // Tissue follows the muscle path. Beyond the last sucker in the
  // grip, damp the response over a longer time towards the fine tip.
  const skin=arms.map(a=>a.points.map(()=>({x:0,z:0,lift:0})));
  function settleSkin(a,init) {
    const row=skin[a.i];
    for(let j=grip+3;j<count;j++) {
      const p=a.points[j], b=a.points[j-1], c=a.points[Math.min(j+1,count-1)];
      const q=row[j], amount=j===count-1?0:.22;
      const lag=.125*ease((j-grip-2)/9);
      const follow=init ? 1 : step/(step+lag);
      q.x+=(p.x+amount*(b.x+c.x-2*p.x)-q.x)*follow;
      q.z+=(p.z+amount*(b.z+c.z-2*p.z)-q.z)*follow;
      q.lift+=(p.lift-q.lift)*follow;
    }
  }
  let x=origin?.x??0,z=origin?.z??1.45,yaw=origin?.yaw??(single?0:1.32),vx=0,vz=0,elapsed=0,delay=0,clock=0;
  let gaze=yaw,turn=0,started=false,nextProbe=.3,nextLook=2.1,tone=0,balance=0;
  for(const a of arms) a.angle+=yaw;

  function begin(a,state,duration) {
    a.state=state; a.time=0; a.duration=duration;
  }
  // After a swim, explore an arc beside the landing patch. Starting a
  // tight turn back to the tank centre immediately can trap a grip.
  const bearing=yaw-1.32;
  const cx=origin ? x-1.45*Math.sin(bearing) : 0;
  const cz=origin ? z-1.45*Math.cos(bearing) : 0;
  function choose(L,release) {
    // The direction of travel biases which arm takes the load. Facing
    // stays fixed on a bearing between looks (Levy et al., movies S1/S2).
    const radius=Math.hypot(x-cx,z-cz);
    const dir=Math.atan2(x-cx,z-cz)-Math.atan(2.4*(radius-1.45));
    if(!single && clock>=nextLook) {
      const look=wrap(dir+Math.PI*(random()-.5)*1.7-gaze);
      gaze+=origin ? 1.10*Math.tanh(look/1.10) : look;
      nextLook=clock+2.7+4.4*random();
    }
    turn+=(1.65*Math.sin(wrap(gaze-yaw)*.83)-3.6*turn)*step;
    yaw+=turn*step;
    if(!single && clock>=nextProbe) {
      // A probe aims at one patch of sand rather than swinging with the head.
      const a=arms[2+Math.floor(random()*4)];
      if(a.state==='free') {
        a.reach=clock;
        const angle=yaw+.71*spread[a.i]+(random()-.5)*.7;
        a.goalX=x-.6*Math.cos(angle);
        a.goalZ=z+.6*Math.sin(angle);
        a.curl=(a.i<4?1:-1)*(.7+2.8*random());
      }
      nextProbe=clock+1.55+random()*2.4;
    }

    // A new arm must gather and land BEFORE the current push ends.
    // Estimate how much extension remains, including arms preparing to grip.
    delay-=step;
    if(release || delay>0) return;
    let reserve=0;
    for(const a of arms) {
      if(a.state==='shorten'||a.state==='settle') reserve+=1;
      if(a.state==='push') reserve+=1-a.time/a.duration;
    }
    if(reserve>1.15) return;
    let best, score=-Infinity;
    for(const a of arms) {
      if(a.state!=='free'||a.wait>0||clock-a.reach<1.45||(single&&a.i!==7)) continue;
      const p=a.points[grip],dx=x-p.x,dz=z-p.z;
      const aim=(-dx*Math.cos(dir)+dz*Math.sin(dir))/Math.max(.01,Math.hypot(dx,dz));
      const natural=-Math.cos(yaw+spread[a.i]-dir);
      // Prefer a clear strip of floor along the gathering stroke.
      // Include loose arms too, before a pad can trap one underneath.
      let clear=1;
      if(!single) for(const b of arms) if(a!==b) {
        for(let j=6;j<count;j++) {
          const q=j>grip+2 ? skin[b.i][j] : b.points[j];
          const u=Math.max(0,Math.min(.36,((q.x-p.x)*dx+(q.z-p.z)*dz)/(dx*dx+dz*dz+1e-9)));
          const gap=Math.hypot(q.x-p.x-u*dx,q.z-p.z-u*dz);
          clear=Math.min(clear,gap/(L*(.11-.003*j)));
        }
      }
      const value=.55*aim+.45*natural+.13*random()-.45*(1-clear);
      if(value>score) { best=a; score=value; }
    }
    if(!best || (!single && score<.04)) return;
    begin(best,'shorten',.32+.23*random());
    best.stroke=.30+random()*.064;
    best.target=spread[best.i]+.56*wrap(dir+Math.PI-yaw-spread[best.i]);
    delay=single?6:.38+.22*random();
  }
  // Reserve room for the whole suction patch. Slide the incoming
  // arm sideways before attachment, never a pad already bearing weight.
  function land(a,L) {
    for(const b of arms) {
      if(!b.pins.length || a===b) continue;
      let closest=Infinity, dx=0,dz=0;
      for(let j=grip;j<=grip+2;j++) for(const pin of b.pins) {
        const p=a.points[j], x=p.x-pin.x, z=p.z-pin.z;
        const d=x*x+z*z;
        if(d<closest) { closest=d;dx=x;dz=z; }
      }
      const dist=Math.sqrt(closest);
      if(dist>=.099*L) continue;
      const move=Math.min(.42*L*step,.099*L-dist)/Math.max(.00001,dist);
      for(let j=4;j<=15;j++) {
        const p=a.points[j], w=move*ease((j-4)/4)*ease((15-j)/5);
        p.x+=w*dx;p.z+=w*dz;
      }
    }
  }
  function drive(a,L) {
    a.wait-=step; a.time+=step; a.force=0;
    const u=Math.min(1,a.time/a.duration);
    if((a.state==='shorten'||a.state==='settle')&&!a.pins.length) land(a,L);
    if(a.state==='shorten') {
      a.contraction=1-.36*ease(u);
      if(u===1) begin(a,'settle',.12);
    } else if(a.state==='settle') {
      // Three contact zones land in sequence. Remember a zone's location
      // only after its underside has descended onto the floor.
      if(adhesion && a.pins.length<3 && u>=(a.pins.length+1)/3) {
        const p=a.points[grip+a.pins.length];
        if(p.lift<.001*L) {
          if(!a.pins.length) {
            for(const b of arms) for(const pin of b.pins) for(let j=grip;j<=grip+2;j++) {
              const q=a.points[j];
              if(Math.hypot(q.x-pin.x,q.z-pin.z)<.085*L) {
                // No safe foothold yet. Stay loose and seek a new one.
                begin(a,'shorten',.18);
                return;
              }
            }
            a.base=a.points.slice(0,grip).map(q=>({x:q.x-x,z:q.z-z}));
          }
          a.pins.push({x:p.x,z:p.z});
        }
      }
      if(u===1) {
        const p=a.points[grip];
        a.start=Math.hypot(p.x-x,p.z-z);
        begin(a,'push',.84+.54*random());
      }
    } else if(a.state==='push') {
      const extension=ease(u);
      a.contraction=.64+.78*extension;
      const p=a.points[grip],dx=x-p.x,dz=z-p.z,d=Math.max(.001,Math.hypot(dx,dz));
      const rest=a.start+(a.stroke*L-a.start)*extension;
      const load=ease(a.time/.12)*ease((1-u)/.23);
      a.force=Math.min(.9*a.pins.length,34*Math.max(0,rest-d))*load;
      vx+=step*a.force*dx/d; vz+=step*a.force*dz/d;
      if(u===1) {
        // Keep the loaded shape while the last attachment still bears
        // tension. Relax the whole proximal section after the last release.
        begin(a,'peel',.23);
      }
    } else if(a.state==='peel' && u===1) {
      // A released tip can stay curled as the weight moves elsewhere.
      // Keep this local to the distal arm and let tension ease it open.
      a.release=clock;
      a.roll=(a.i<4?-1:1)*(.8+1.9*Math.abs(Math.sin(a.angle*3+clock)));
      a.pins=[];begin(a,'recover',.54+.25*random());
    } else if(a.state==='recover') {
      a.contraction=1.42-.42*ease(u);
      if(u===1) { begin(a,'free',1);a.wait=.05+random()*.25; }
    }
  }

  // A damped chain in floor coordinates. Propagate changes of bend towards
  // the tip. Shortening acts on the first eight spans only. An attached
  // patch and the resting tail beyond it stay in the floor frame.
  function shape(a,L,init) {
    const age=clock-a.reach;
    const reaching=age<2.2 && a.state==='free';
    if(reaching) a.target=Math.atan2(a.goalZ-z,x-a.goalX);
    const target=reaching?a.target:yaw+(a.state==='free'?spread[a.i]:a.target);
    a.angle+=wrap(target-a.angle)*step*(reaching?4.6:2.3);
    const pts=a.points, pin=a.pins.length>0, pushing=a.state==='push';
    const root=pts[0]; root.x=x;root.z=z;
    const u=a.time/a.duration;
    const contact=pin?grip:count;
    // Take up tension gradually, then let it out along the contact patch.
    const taut=a.state==='settle'?0:pushing?ease(u/.27):1;
    const end=pts[grip];
    const direct=Math.atan2(end.z-z,x-end.x);
    const bend=wrap(direct-a.angle);
    const raising=a.state==='shorten'?Math.sin(Math.PI*u)**2:0;
    for(let j=1;j<count;j++) {
      const p=pts[j],b=pts[j-1],t=j/19;
      if(j>=contact) {
        p.vx=p.vz=0;
        const anchor=a.pins[j-grip];
        if(anchor) {
          const released=a.state==='peel'?ease(u*3-(j-grip)):0;
          p.x=anchor.x; p.z=anchor.z;
          p.lift=.012*L*released;
        } else if(a.state==='settle' && j<=grip+2) {
          p.lift*=1-ease(u);
        }
        continue;
      }
      const wave=age*.79-t;
      const search=reaching?ease(wave/.32)*(1-ease((wave-.42)/.62)):0;
      const arch=raising*ease(j/4)*(1-ease((j-7)/5));
      const roll=a.state==='recover'?Math.sin(Math.PI*u):0;
      const tip=ease((t-.68)/.32);
      const since=clock-(a.release??-10);
      const loose=a.state==='free'||a.state==='recover';
      const hook=loose && !reaching && since<2.6 ?
        a.roll*ease((since-.24*tip)/.55)*(1-ease((since-.85)/1.75)):0;
      const curl=tip*(hook+a.curl*ease((wave-.34)/.48)*(1-ease((age-1.75)/.45)));
      const effort=Math.max(search,arch,roll*(1-t));
      const fold=pin && j<grip ? ease((j-1)/5)*ease((grip-j)/2)*(.054-.035*taut):0;
      const lift=L*(fold+.059*arch+.087*search*t+.043*roll*ease((j-4)/4)*(1-ease((j-10)/6))
        +.012*Math.abs(curl));
      const verticalLimit=L*.4*step;
      p.lift+=Math.max(-verticalLimit,Math.min(verticalLimit,.15*(lift-p.lift)));
      if(a.state==='settle' && j>=grip && j<=grip+2) p.lift*=1-ease(u*3);
      // A relaxed distal arm gathers under the web. A probing bend
      // lengthens one region at a time, leaving the tip behind.
      const gather=ease((j-8)/5);
      const length=L*a.length*(j<=grip?a.contraction:1)*(1-(.30+.10*ease((a.length-.028)/.015))*gather+.32*search);
      const dy=p.lift-b.lift;
      const len=Math.sqrt(Math.max(length*length*.36,length*length-dy*dy));
      if(init) {
        const q=Math.max(0,(j-3)*5/16), k=Math.min(4,Math.floor(q));
        // Redirect the free lengths with the approach, keeping each
        // span's length. This same chain takes over the next crawl.
        const sweep=(origin?.bank||0)*ease(j/13)*(.22+.15*Math.cos(spread[a.i]));
        // Lead with one dorsal arm and keep a deeper bend in its
        // neighbour. The arm on the inside of a bank gathers more.
        const lead=origin ? Math.cos(spread[a.i]-.7*(origin.bank??0)) : 0;
        const bendIn=lead*ease(j/10)*(.23*Math.cos(a.i*2.2)-.30);
        const angle=yaw+sweep+bendIn+start[a.i][k]+(q-k)*(start[a.i][k+1]-start[a.i][k]);
        p.x=b.x-len*Math.cos(angle); p.z=b.z+len*Math.sin(angle);
        continue;
      }
      // Sand friction acts on each span in world space. Only a lifted
      // span follows the active reach. A slack, grounded one stays put
      // until its neighbour pulls it taut or folds it under compression.
      const dx=p.x-b.x,dz=p.z-b.z;
      const dist=Math.sqrt(dx*dx+dz*dz);
      const angle=Math.atan2(dz,-dx);
      const base=1-ease((j-2)/6);
      const strength=base*5+effort*7+Math.abs(curl)*1.25;
      // A loose arm folds around the flank. Keep neighbouring
      // spans turning together rather than aiming the whole tip.
      const sweep=(a.i<4?-1:1)*ease((t-.32)/.45)*(1-effort);
      let aim=a.angle+curl+(a.i<4?-1:1)*.8*arch;
      if(search>0) aim=Math.atan2(a.goalZ-b.z,b.x-a.goalX)+curl;
      let theta=angle+wrap(aim-angle)*step*strength;
      if(j>1 && sweep) {
        const prev=pts[j-2], prior=Math.atan2(b.z-prev.z,prev.x-b.x);
        // A resting tip can hold a hook even when the shoulder
        // swings away. Straighten it locally as the reach arrives.
        const hookSign=a.i<4?-1:1;
        const bendGoal=hookSign*(.15+.40*Math.abs(Math.sin(start[a.i][5]*2)));
        const close=tip*(1-search);
        theta+=wrap(prior+sweep*.23+bendGoal*close-theta)*step*(4+7*close);
      }
      if(j>1) {
        const prev=pts[j-2], prior=Math.atan2(b.z-prev.z,prev.x-b.x);
        const maxTurn=.30+.35*ease((t-.48)/.5);
        const bend=wrap(theta-prior);
        theta=prior+Math.max(-maxTurn,Math.min(maxTurn,bend));
      }
      // On the floor a change at the shoulder should not rotate a
      // whole line of spans in one tick. Retain the local bearing and
      // yield to the bend progressively. A searching arm has less drag.
      const tail=ease((j-8)/5);
      const grounded=tail*(1-ease(p.lift/(.045*L)))*(1-search);
      const rotation=wrap(theta-angle);
      const turnStep=step*(1.3+3.8*effort+1.6*tip);
      theta=angle+rotation+grounded*(Math.max(-turnStep,Math.min(turnStep,rotation))-rotation);
      const slack=len*(1-effort)*(.015+.13*(1-base));
      const extension=dist-len;
      const correction=Math.sign(extension)*Math.max(0,Math.abs(extension)-slack);
      // A slender resting span can gather locally. Only pull the
      // next span along once the slack is used up.
      const tension=ease((Math.abs(extension)/len-.16)/.5);
      const radius=dist-correction*(.61+.26*effort)*(1-.91*grounded*(1-tension));
      let nx=b.x-radius*Math.cos(theta), nz=b.z+radius*Math.sin(theta);
      if(pin&&j<grip) {
        const v=j/grip;
        // The loaded section bows near the foot. Strain is concentrated
        // on the body side of the contact, leaving the tip at rest.
        const arc=.075*L*v*v*Math.sin(v*Math.PI)*Math.sin(bend);
        nx=x+(1-taut)*a.base[j].x+taut*((end.x-x)*v+arc*Math.sin(direct));
        nz=z+(1-taut)*a.base[j].z+taut*((end.z-z)*v+arc*Math.cos(direct));
      }
      // Water resistance limits recoil. On release each sucker follows
      // its neighbour instead of jumping to the unstretched position.
      const limit=L*step*(.74-.18*t+.12*(1-ease((j-8)/4))-.34*grounded*(1-.65*tension));
      const speed2=(nx-p.x)**2+(nz-p.z)**2;
      const damping=init?1:limit/Math.sqrt(limit*limit+speed2);
      // Inertia at the slender end prevents a travelling bend from
      // cracking the tip like a whip. Never ease an attached patch.
      const relax=1-.76*ease((j-6)/9);
      p.vx+=((nx-p.x)*damping-p.vx)*relax;
      p.vz+=((nz-p.z)*damping-p.vz)*relax;
      p.x+=p.vx; p.z+=p.vz;
    }
  }
  return {
    arms,
    sample:(i,j)=>j>grip+2?skin[i][j]:arms[i].points[j],
    planted:(i,j)=>j>=grip && j<grip+arms[i].pins.length,
    advance(f,dt,h,release=false) {
      const L=f.K.len;
      if(!started) {for(const a of arms) { shape(a,L,true); settleSkin(a,true); }started=true;}
      elapsed+=dt;
      while(elapsed+1e-10>=step) {
        elapsed-=step;clock+=step;
        choose(L,release);
        for(const a of arms) drive(a,L);
        // Let the body carry momentum through the change of support.
        const drag=Math.exp(-step*(1.9+3*Math.hypot(vx,vz)));
        vx*=drag;vz*=drag;
        x+=vx*step;z+=vz*step;
        for(const a of arms) { shape(a,L,false); settleSkin(a,false); }
        const load=arms.reduce((total,a)=>total+a.force,0);
        tone+=(load-tone)*step*3.8;
        // The mantle yields toward the unloaded side. Measure the
        // sideways component of each push in the head frame.
        let side=0;
        for(const a of arms) if(a.force) {
          const p=a.points[grip], dx=x-p.x,dz=z-p.z;
          side+=a.force*(dx*Math.sin(yaw)+dz*Math.cos(yaw))/Math.max(.01,Math.hypot(dx,dz));
        }
        balance+=(side-balance)*step*3.3;
      }
      f.speed=Math.hypot(vx,vz);
      f.pos.set(x,h.ground(x,z)+L*(.107+.045*tone),z);
      f.yaw=yaw; f.yr=0; f.own=true; f.g=1;
      f.pa=f.sq=f.V=f.sv=0;
      f.balance=balance;
      f.pitch=.59+.14*tone;
      f.bo=-.95-.19*tone+.049*Math.sin(3.6*(f.w||0)-.8);
    }
  };
}
