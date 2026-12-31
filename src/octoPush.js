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
const lengths = [.62,.76,.67,.81,.55,.48,.60,.84];
const curls = [-1.2,-.7,-1.5,4.1,-3.1,-4.5,1.7,-.6];
function arm(i) {
  return {i, points:Array.from({length:count},()=>({x:0,z:0,lift:0})),
    state:'free', time:0, duration:1, wait:0, reach:0, curl:curls[i], wantedCurl:curls[i],
    angle:spread[i], target:spread[i], next:[3,.2,4,.1,2.8,1.4,5,4.4][i], length:lengths[i]/19,
    contraction:1, force:0, pins:[]};
}

// The neural command is a change of resting length. Only a load-bearing
// patch of suckers can convert the length error into a reaction on the body.
export function crawl({single=false, adhesion=true, seed=391}={}) {
  const random = () => (seed=seed*16807%2147483647)/2147483647;
  const arms=Array.from({length:8},(_,i)=>arm(i));
  let x=0,z=1.45,yaw=0,vx=0,vz=0,elapsed=0,delay=.18,clock=0;
  let gaze=0,lookTime=2.6,started=false;
  function begin(a,state,duration) {
    a.state=state; a.time=0; a.duration=duration;
  }
  function choose() {
    // Bias the choice of working arms towards the open floor. This only
    // selects a muscle to recruit. It never sets a velocity or position.
    const radius=Math.hypot(x,z);
    const dir=Math.atan2(x,z)-Math.atan(2.4*(radius-1.45));
    if(clock>lookTime) { gaze=(random()-.5)*1.45;lookTime=clock+2+random()*4; }
    yaw+=wrap(dir+gaze-yaw)*step*.78;
    if((delay-=step)>0) return;
    let best, score=.25;
    for(const a of arms) {
      if(a.state!=='free'||a.wait>0||(single&&a.i!==7)) continue;
      const p=a.points[grip], dx=x-p.x,dz=z-p.z;
      const aim=(-dx*Math.cos(dir)+dz*Math.sin(dir))/Math.max(.01,Math.hypot(dx,dz));
      const value=single?1:aim+.26*random();
      if(value>score) { best=a; score=value; }
    }
    if(!best) return;
    begin(best,'shorten',.42+.28*random());
    best.stroke=.31+random()*.067;
    best.target=spread[best.i]+.46*wrap(dir+Math.PI-yaw-spread[best.i]);
    delay=single?6:.59+random()*.76+(random()<.18?1.1:0);
  }
  function drive(a,L) {
    a.wait-=step; a.time+=step; a.force=0;
    const u=Math.min(1,a.time/a.duration);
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
      const load=Math.min(1,a.time/.09)*ease((1-u)/.14);
      a.force=Math.min(.9*a.pins.length,106*Math.max(0,rest-d))*load;
      vx+=step*a.force*dx/d; vz+=step*a.force*dz/d;
      if(u===1) {
        // Keep the loaded shape while the last attachment still bears
        // tension. Relax the whole proximal section after the last release.
        begin(a,'peel',.23);
      }
    } else if(a.state==='peel' && u===1) {
      a.pins=[];begin(a,'recover',.54+.25*random());
    } else if(a.state==='recover') {
      a.contraction=1.42-.42*ease(u);
      if(u===1) { begin(a,'free',1);a.wait=.16+random()*.6; }
    }
  }

  // A damped chain in floor coordinates. Propagate changes of bend towards
  // the tip. Shortening acts on the first eight spans only. An attached
  // patch and the resting tail beyond it stay in the floor frame.
  function shape(a,L,init) {
    if(clock>a.next && a.state==='free') {
      a.next=clock+1.3+random()*3.4;
      a.target=spread[a.i]+(random()-.5)*.62;
      a.wantedCurl=(random()-.5)*9;
      a.reach=clock;
    }
    a.curl+=(a.wantedCurl-a.curl)*step*1.65;
    a.angle+=(a.target-a.angle)*step*3;
    const pts=a.points, pin=a.pins.length>0, pushing=a.state==='push';
    const root=pts[0]; root.x=x;root.z=z;
    const u=a.time/a.duration;
    const contact=pin?grip:count;
    // Take up tension gradually, then let it out along the contact patch.
    const taut=a.state==='settle'?0:pushing?ease(u/.27):1;
    const end=pts[grip];
    const direct=Math.atan2(end.z-z,x-end.x);
    const bend=wrap(direct-yaw-a.angle);
    const raising=a.state==='shorten'?Math.sin(Math.PI*u)**2:0;
    for(let j=1;j<count;j++) {
      const p=pts[j],b=pts[j-1],t=j/19;
      if(j>=contact) {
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
      const wave=a.reach?(clock-a.reach)*.82-t:-1;
      const search=a.state==='free'&&wave>0&&wave<.6?Math.sin(Math.PI*wave/.6)**2:0;
      const arch=raising*ease(j/4)*(1-ease((j-7)/5));
      const sign=a.i<4?-1:1;
      // The thick end starts in its own sector. More distal spans fold
      // into loose bundles until a reach travels through them.
      const bunch=sign*(1.94-Math.abs(a.angle))*.61;
      const aim=yaw+a.angle+sign*(-.08+.14*ease(t*1.6))
        +bunch*ease((t-.14)/.58)*(1-search)
        +a.curl*ease((t-.61)/.41)+.56*sign*(arch-search);
      // Curling up uses part of the length of a span. Reduce the
      // horizontal projection rather than stretching the tip to lift it.
      const tip=ease((t-.69)/.31);
      const roll=a.state==='recover'?Math.sin(Math.PI*u):0;
      const rise=(.54*search+.40*roll)*Math.sin(Math.PI*ease((t-.18)/.82));
      const pitch=rise+.88*tip*Math.min(1,Math.abs(a.curl)/4);
      const len=L*a.length*(j<=grip?a.contraction:1)*Math.cos(pitch);
      const dx=p.x-b.x,dz=p.z-b.z;
      const angle=Math.atan2(dz,-dx);
      const follow=step*(6-3*t+10*search+6*arch);
      let turn=init?aim:angle+wrap(aim-angle)*follow;
      if(j>1 && !init) {
        const prev=pts[j-2], prior=Math.atan2(b.z-prev.z,prev.x-b.x);
        const maxTurn=.34+.61*ease((t-.47)/.35);
        turn=prior+Math.max(-maxTurn,Math.min(maxTurn,wrap(turn-prior)));
      }
      const dist=init?len:len+.24*(Math.hypot(dx,dz)-len);
      let nx=b.x-dist*Math.cos(turn), nz=b.z+dist*Math.sin(turn);
      if(pin&&j<grip) {
        const v=j/grip;
        const arc=.016*L*Math.sin(v*Math.PI)*Math.sin(bend);
        nx=x+(1-taut)*a.base[j].x+taut*((end.x-x)*v+arc*Math.sin(direct));
        nz=z+(1-taut)*a.base[j].z+taut*((end.z-z)*v+arc*Math.cos(direct));
      }
      // Water resistance limits recoil. On release each sucker follows
      // its neighbour instead of jumping to the unstretched position.
      const limit=L*step*(.72+.31*t);
      const speed2=(nx-p.x)**2+(nz-p.z)**2;
      const damping=init?1:limit/Math.sqrt(limit*limit+speed2);
      p.x+=(nx-p.x)*damping; p.z+=(nz-p.z)*damping;
      const contactZone=ease((j-5)/3)*(1-ease((j-10)/3));
      const lift=L*(.053*arch+.075*search*t+.045*roll*contactZone
        +.065*tip**1.4*Math.min(1,Math.abs(a.curl)/4));
      // Settle the pad before asking it to carry any load.
      if(a.state==='settle' && j>=grip && j<=grip+2) p.lift*=1-ease(u*3);
      const verticalLimit=L*.46*step;
      p.lift+=init?lift-p.lift:Math.max(-verticalLimit,Math.min(verticalLimit,.19*(lift-p.lift)));
    }
  }
  return {
    arms,
    sample:(i,j)=>arms[i].points[j],
    // Fade the overlap correction out before landing, then restore it
    // gradually on release. A binary switch makes the pad jump in height.
    clearance(i,j) {
      if(j<grip-2 || j>grip+4) return 1;
      const a=arms[i],u=a.time/a.duration;
      const down=a.state==='free'?0:a.state==='shorten'?ease((u-.62)/.38):
        a.state==='recover'?1-ease(u/.55):1;
      return 1-down*ease((j-grip+3)/3)*ease((grip+5-j)/3);
    },
    planted:(i,j)=>j>=grip && j<grip+arms[i].pins.length,
    advance(f,dt,h) {
      const L=f.K.len;
      if(!started) {for(const a of arms) shape(a,L,true);started=true;}
      elapsed+=dt;
      while(elapsed+1e-10>=step) {
        elapsed-=step;clock+=step;
        choose();
        for(const a of arms) drive(a,L);
        vx*=Math.exp(-step*9);vz*=Math.exp(-step*9);
        x+=vx*step;z+=vz*step;
        for(const a of arms) shape(a,L,false);
      }
      f.speed=Math.hypot(vx,vz);
      f.pos.set(x,h.ground(x,z)+L*(.159+.073*f.speed),z);
      f.yaw=yaw; f.yr=0; f.own=true; f.g=1;
      f.pa=f.sq=f.V=f.sv=0;
      f.pitch=.54+.18*f.speed; f.bo=-1.16-.23*f.speed;
    }
  };
}
