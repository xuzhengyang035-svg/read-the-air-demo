// For filming: without a camera, generate an abstract mesh face (dots only, nobody recognisable) whose expression follows the emotion;
// every 100 ms it hands the "recognition result" to the extension's Sense page (PRSense.set); the orb, colours and trail are computed by the extension.
// Usage (in the side panel page): FaceDemo.start(); FaceDemo.to({ 伤心: .6, 生气: .2 }, 1500)
(() => {
  const P = { 平静: {}, 开心: { smile: 1, eye: .85 }, 伤心: { smile: -.9, brow: -1, eye: .7, browY: -.02 },
    生气: { smile: -.45, brow: 1, eye: .8, browY: .05 }, 焦虑: { smile: -.2, brow: -.6, eye: 1.2, open: .25, browY: -.05 },
    惊讶: { open: .8, eye: 1.35, browY: -.1 }, 厌恶: { smile: -.5, brow: .5, eye: .8 } };
  let cur = { 平静: 1 }, from = cur, to = cur, t0 = 0, dur = 1, timer = 0, start = performance.now();
  const mix = (w) => {   // emotion weights → face parameters
    const e = { smile: 0, brow: 0, eye: 1, open: 0, browY: 0 }, tot = Object.values(w).reduce((a, b) => a + b, 0) || 1;
    for (const [k, v] of Object.entries(w)) for (const p of ['smile', 'brow', 'open', 'browY']) e[p] += (P[k]?.[p] || 0) * v / tot;
    e.eye = 1 + Object.entries(w).reduce((a, [k, v]) => a + ((P[k]?.eye ?? 1) - 1) * v / tot, 0);
    return e;
  };
  function points(e, t) {
    const [W, H] = PRSense.size(), cx = W / 2 + Math.sin(t * .37) * 6, cy = H * .5 + Math.sin(t * .51) * 4, RX = H * .23, RY = H * .3;
    const yaw = Math.sin(t * .42) * .16 + Math.sin(t * 1.3) * .02, pitch = Math.sin(t * .33) * .06, roll = Math.sin(t * .27) * .04;
    const out = [], cy_ = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll);
    const put = (u, v, dz = 0) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u * .9 - v * v * .7)) + dz;
      const x = u * cy_ + z * sy, y = v + pitch * z;
      const rx = x * cr - y * sr, ry = x * sr + y * cr;
      out.push([cx + rx * RX + (Math.random() - .5) * .6, cy + ry * RY + (Math.random() - .5) * .6]);
    };
    // face: rings of contour + a sparse grid (narrower at the chin)
    const half = (v) => Math.sqrt(Math.max(0, 1 - v * v)) * (v > 0 ? 1 - .28 * v : 1);
    for (let v = -.96; v <= .97; v += .1) for (let u = -1; u <= 1; u += .11) if (Math.abs(u) <= half(v) * .98 && !(Math.abs(Math.abs(u) - .38) < .22 && Math.abs(v + .2) < .1) && !(Math.abs(u) < .34 && Math.abs(v - .48) < .1)) put(u, v);
    for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, v = Math.sin(a); put(Math.cos(a) * half(v), v); }
    // eyes
    for (const s of [-1, 1]) {
      const ex = s * .38, ey = -.2, rx = .16, ry = .065 * e.eye;
      for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; put(ex + Math.cos(a) * rx, ey + Math.sin(a) * ry * (Math.sin(a) < 0 ? 1.15 : .85), .03); }
      put(ex, ey, .04);
      // brows: brow > 0 inner ends down (angry), < 0 inner ends up (sad / anxious)
      for (let i = 0; i <= 10; i++) { const k = i / 10, u = s * (.16 + k * .42), arch = Math.sin(k * Math.PI) * .045; put(u, -.42 + e.browY - arch + (1 - k) * e.brow * .07, .03); }
    }
    // nose
    for (let i = 0; i <= 7; i++) put(0, -.12 + i * .045, .12);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put(s * (.05 + i * .025), .2 - (i === 3 ? .02 : 0), .08);
    // mouth: upper and lower lip; corners follow smile, open opens it
    const mw = .3 + Math.max(0, e.smile) * .04, my = .5, lift = e.smile * .085;
    for (let i = 0; i <= 16; i++) {
      const k = i / 16 * 2 - 1, u = k * mw, c = (1 - k * k);
      put(u, my - c * .03 - (1 - c) * lift * 1.1 - e.open * .05 * c, .04);
      put(u, my + c * (.035 + e.open * .09) - (1 - c) * lift * 1.1 - c * lift * .4, .04);
    }
    return out;
  }
  const ease = (x) => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
  function tick() {
    const now = performance.now(), k = Math.min(1, (now - t0) / dur), e = ease(k), w = {};
    for (const n of new Set([...Object.keys(from), ...Object.keys(to)])) w[n] = (from[n] || 0) * (1 - e) + (to[n] || 0) * e;
    cur = w;
    // add a little jitter to the scores, like real model output
    const noisy = {}; for (const [n, v] of Object.entries(w)) if (v > .01) noisy[n] = Math.max(0, v + (Math.random() - .5) * .06);
    PRSense.set(noisy, points(mix(w), (now - start) / 1000));
  }
  window.FaceDemo = {
    start() { if (timer) return; PRSense.demo(); timer = setInterval(tick, 100); },
    to(w, ms = 1500) { from = cur; to = w; t0 = performance.now(); dur = ms; },
  };
})();
