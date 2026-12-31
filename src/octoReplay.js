// Asset Viewer only. Source pixels in the floor plane. Each little-endian
// signed 16-bit row holds body x,z (quarter pixels), heading (1/10000 rad),
// then 8 arms x 20 samples of x,z and estimated elevation (quarter pixels).
import { frames, stride } from './octoTrack.js';

const rows = frames.map(encoded => {
  const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  return Float32Array.from({ length: bytes.length / 2 }, (_, i) =>
    view.getInt16(i*2, true) / (i === 2 ? 10000 : 4));
});
const run = Math.hypot(...stride), dx = stride[0]/run, dz = stride[1]/run;
const direction = Math.atan2(dz, dx), radius = 2.25;
const lerp = (a,b,t) => a + (b-a)*t;

export function replay() {
  let frame = 0, lap, scale, a, b, t, seam;
  // Wrap the whole floor onto a broad circle. A stationary contact keeps
  // exactly the same world coordinates, even as the body turns above it.
  function read(k, offset = 0) {
    return lerp(a[k], b[k] + (seam ? offset : 0), t);
  }
  const point = {};
  function place(k) {
    const x = read(k,stride[0]) - rows[0][0], z = read(k+1,stride[1]) - rows[0][1];
    const angle = (lap*run + x*dx + z*dz)*scale/radius - direction;
    const r = radius + (z*dx-x*dz)*scale;
    point.x = r*Math.sin(angle);
    point.z = r*Math.cos(angle);
    return angle;
  }
  return {
    advance(f,dt,h) {
      frame += dt*25;
      lap = Math.floor(frame/rows.length);
      const index = Math.floor(frame)%rows.length;
      t = frame-Math.floor(frame);
      seam = index === rows.length-1;
      a = rows[index];
      b = rows[seam ? 0 : index+1];
      scale = f.K.len/365;
      f.yaw = read(2) + direction + place(0);
      f.yr = 0;
      f.pos.set(point.x, h.ground(point.x, point.z) + .17*f.K.len, point.z);
      f.own = true;
      f.g = 1;
      f.pa = f.sq = f.V = f.sv = 0;
      f.pitch = .56;
      f.bo = -1.18;
    },
    sample(i,j) {
      const k = 3 + 3*(20*i+j);
      place(k);
      point.lift = read(k+2)*scale;
      return point;
    }
  };
}
