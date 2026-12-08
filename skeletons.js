// The bone drawings inside every animal's glass block, shared by index.html and beach.html.
// No three.js needed: each animal is drawn on a plain 256 x 256 canvas, facing right.
//
//   Skeletons.canvas('Japanese Sea Lion') -> a <canvas> with its skeleton on it
//   Skeletons.alive('Baiji (Yangtze River Dolphin)') -> a <canvas> with the living animal, or null if none is drawn yet
//   Skeletons.art(name) -> what its block should show: the living animal once every clue about it has been found
//                          (needs questions.js), otherwise its skeleton. Uses the hand-drawn pictures in animalart.js.
//   Skeletons.texture(THREE, name) -> the same, as a three.js texture
//   Skeletons.url(name) -> the same drawing as a picture address, for an <img>
window.Skeletons = (() => {
  // ---------- skeletons ----------
  // Every animal in a box is just bones now, drawn on a canvas facing right.
  const SKELETONS = {
    'Xerces Blue Butterfly': { type: 'butterfly' },
    'Golden Toad': { type: 'frog' },
    'Bramble Cay Melomys': { type: 'quad', leg: 0.5, skull: 36, snout: 0.5, tail: 62, neckUp: 0.6, chest: 0.6 },
    'Carolina Parakeet': { type: 'bird', tilt: 0.75, legs: 0.7, R: 15, beak: [1.0, 1.4, 0.9], tail: 1.6 },
    'Passenger Pigeon': { type: 'bird', tilt: 0.25, legs: 0.8, R: 12, beak: [1.0, 0.6, 0.1], tail: 1.4 },
    'Heath Hen': { type: 'bird', tilt: 0.2, legs: 1, R: 13, beak: [0.9, 0.9, 0.35], body: 1.1 },
    'Laughing Owl': { type: 'bird', tilt: 1.1, legs: 0.8, R: 22, beak: [0.6, 1.0, 0.6], neck: 0.6 },
    'Ivory-billed Woodpecker': { type: 'bird', tilt: 0.9, legs: 0.7, R: 15, beak: [2.4, 0.7, 0], tail: 1.4 },
    'Great Auk': { type: 'bird', tilt: 1.25, legs: 0.55, R: 15, beak: [1.4, 1.8, 0.4], body: 1.15 },
    'Dodo': { type: 'bird', tilt: 0.35, legs: 0.7, R: 20, beak: [1.8, 1.4, 0.75], body: 1.3, neck: 0.8 },
    'Pinta Island Tortoise': { type: 'tortoise' },
    'Baiji (Yangtze River Dolphin)': { type: 'dolphin' },
    'Pyrenean Ibex': { type: 'quad', leg: 1, skull: 38, horns: 'ibex', tail: 15 },
    'Quagga': { type: 'quad', leg: 1.05, skull: 60, snout: 0.4, tail: 45, neckUp: 1.3 },
    'Thylacine (Tasmanian Tiger)': { type: 'quad', leg: 0.7, skull: 52, snout: 0.45, tail: 58, stiffTail: true },
    'Japanese Sea Lion': { type: 'seal', upright: true },
    'Caribbean Monk Seal': { type: 'seal' },
    'Aurochs': { type: 'quad', leg: 0.95, skull: 46, horns: 'cow', tail: 55, hump: 6 },
    "Steller's Sea Cow": { type: 'seacow' },
    'Western Black Rhino': { type: 'quad', leg: 0.8, skull: 58, horns: 'rhino', tail: 30, hump: 4, heavy: true },
    'Woolly Mammoth': { type: 'quad', leg: 1.0, skull: 42, dome: 1.9, tusks: true, tail: 25, hump: 22, neckUp: 0.3, heavy: true },
  };

  const BONE = '#f2efe8', BONE_LINE = '#151515';

  function boneKit(ctx) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const dot = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    // a dark outline under a pale stroke
    const two = (w, draw) => {
      ctx.strokeStyle = BONE_LINE; ctx.lineWidth = w + 4; ctx.beginPath(); draw(); ctx.stroke();
      ctx.strokeStyle = BONE; ctx.lineWidth = w; ctx.beginPath(); draw(); ctx.stroke();
    };
    const k = {
      ctx,
      // a long bone with knobbly ends
      bone(x1, y1, x2, y2, w = 6) {
        for (const [col, e] of [[BONE_LINE, 2], [BONE, 0]]) {
          ctx.strokeStyle = col; ctx.lineWidth = w + e * 2;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          dot(x1, y1, w * 0.8 + e, col); dot(x2, y2, w * 0.8 + e, col);
        }
      },
      chain(pts, w = 6) { for (let i = 1; i < pts.length; i++) k.bone(...pts[i - 1], ...pts[i], w); },
      curve(x1, y1, cx, cy, x2, y2, w = 4) { two(w, () => { ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); }); },
      // a solid bony shape (skull, pelvis, shell...)
      shape(draw, line = 2.5) {
        ctx.beginPath(); draw(ctx); ctx.closePath();
        ctx.fillStyle = BONE; ctx.fill();
        ctx.strokeStyle = BONE_LINE; ctx.lineWidth = line; ctx.stroke();
      },
      hole(x, y, rx, ry = rx) { ctx.fillStyle = BONE_LINE; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); },
      seam(draw, w = 1.6) { ctx.strokeStyle = BONE_LINE; ctx.lineWidth = w; ctx.beginPath(); draw(ctx); ctx.stroke(); },
      // n points along a quadratic curve, radius r0 -> r1
      path(x0, y0, cx, cy, x1, y1, n, r0, r1) {
        const pts = [];
        for (let i = 0; i < n; i++) {
          const t = i / (n - 1), u = 1 - t;
          pts.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1, r0 + (r1 - r0) * t]);
        }
        return pts;
      },
      // a column of vertebrae
      vert(pts) {
        for (const [x, y, r] of pts) dot(x, y, r + 1.8, BONE_LINE);
        for (const [x, y, r] of pts) dot(x, y, r, BONE);
        for (const [x, y, r] of pts) dot(x, y, r * 0.28, '#b9b5ac');
      },
      // ribs hanging off spine points, sweeping back as they go down
      ribs(pts, len, w = 3.5, sweep = 1) {
        for (const [x, y] of pts) k.curve(x, y, x + 14 * sweep, y + len * 0.55, x - 4 * sweep, y + len, w);
      },
      mirror(draw) { ctx.save(); ctx.translate(256, 0); ctx.scale(-1, 1); draw(); ctx.restore(); },
      faint(draw, a = 0.55) { ctx.save(); ctx.globalAlpha = a; draw(); ctx.restore(); },
    };
    return k;
  }

  // a mammal skull seen from the side; (x, y) is the back of the skull where the neck joins
  function mammalSkull(k, x, y, len, o = {}) {
    const h = len * (o.snout ?? 0.5), dome = o.dome ?? 1;
    // lower jaw first, so the skull sits on top of it
    k.shape(c => {
      c.moveTo(x + len * 0.12, y + h * 0.45);
      c.quadraticCurveTo(x + len * 0.2, y + h * 1.05, x + len * 0.35, y + h * 0.9);
      c.lineTo(x + len * 0.92, y + h * 0.72);
      c.lineTo(x + len * 0.93, y + h * 0.5);
      c.lineTo(x + len * 0.3, y + h * 0.55);
    });
    k.shape(c => {
      c.moveTo(x - 3, y - h * 0.15);
      c.quadraticCurveTo(x + len * 0.18, y - h * 1.05 * dome, x + len * 0.5, y - h * 0.5 * (1 + (dome - 1) * 0.6));
      c.quadraticCurveTo(x + len * 0.85, y - h * 0.3, x + len, y + h * 0.05);
      c.lineTo(x + len * 0.97, y + h * 0.45);
      c.quadraticCurveTo(x + len * 0.55, y + h * 0.42, x + len * 0.25, y + h * 0.55);
      c.quadraticCurveTo(x + 2, y + h * 0.5, x - 3, y - h * 0.15);
    });
    // teeth
    k.seam(c => {
      for (let i = 0; i < 7; i++) {
        const tx = x + len * (0.35 + i * 0.09);
        c.moveTo(tx, y + h * 0.45); c.lineTo(tx, y + h * 0.58);
      }
    }, 1.4);
    k.hole(x + len * 0.36, y - h * 0.12, len * 0.1, len * 0.085);  // eye socket
    k.hole(x + len * 0.93, y + h * 0.12, len * 0.035, len * 0.05); // nose
    k.hole(x + len * 0.1, y + h * 0.18, len * 0.04);              // ear
  }

  function drawQuad(k, p) {
    const G = 224;
    const leg = p.leg ?? 1;
    const bodyY = G - 108 * leg;
    const hx = 62, hy = bodyY + (p.hump ? p.hump * 0.3 : 0);
    const sx = 168, sy = bodyY - (p.hump ?? 0);
    const L1 = G - hy, L2 = G - sy;
    const w = p.heavy ? 7.5 : 6;
    const hind = dx => k.chain([[hx + dx, hy], [hx + 16 + dx, hy + L1 * 0.4], [hx - 2 + dx, hy + L1 * 0.74], [hx + 10 + dx, G]], w);
    const front = dx => k.chain([[sx - 2 + dx, sy + 8], [sx + 4 + dx, sy + L2 * 0.45], [sx + dx, sy + L2 * 0.8], [sx + 10 + dx, G]], w);
    k.faint(() => { hind(14); front(14); });

    // tail
    const tl = p.tail ?? 40;
    const tail = p.stiffTail
      ? k.path(hx - 6, hy + 2, hx - tl * 0.5, hy + 6, hx - tl * 0.9, hy + tl * 0.45, Math.max(4, Math.round(tl / 8)), 4, 1.8)
      : k.path(hx - 6, hy + 2, hx - tl * 0.55, hy, hx - tl * 0.6, hy + tl * 0.85, Math.max(3, Math.round(tl / 8)), 4, 1.6);
    k.vert(tail);

    // backbone, arched a little
    const spine = k.path(hx, hy, (hx + sx) / 2, Math.min(hy, sy) - 16, sx, sy, 13, 4.5, 5.5);
    const chest = (p.chest ?? 0.5) * L2;
    spine.slice(5, 12).forEach(([x, y], i) => k.ribs([[x, y]], chest * (0.55 + i * 0.07), p.heavy ? 4.5 : 3.5));
    k.vert(spine);

    // shoulder blade and hip bone
    k.shape(c => { c.moveTo(sx - 18, sy - 6); c.lineTo(sx - 4, sy - 10); c.lineTo(sx + 2, sy + 14); c.lineTo(sx - 6, sy + 16); });
    k.shape(c => { c.moveTo(hx - 14, hy - 8); c.quadraticCurveTo(hx + 6, hy - 14, hx + 16, hy - 4); c.lineTo(hx + 4, hy + 14); c.quadraticCurveTo(hx - 8, hy + 14, hx - 14, hy - 8); });
    k.hole(hx + 1, hy + 3, 3.5);

    // neck and head
    const nu = p.neckUp ?? 1;
    const bx = sx + 20, by = sy - 28 * nu;
    k.vert(k.path(sx, sy, sx + 12, sy - 16 * nu, bx, by, 6, 5, 4));
    if (p.horns === 'cow') {
      const len = p.skull;
      k.curve(bx + len * 0.25, by - len * 0.28, bx - len * 0.35, by - len * 0.6, bx - len * 0.05, by - len * 1.1, 6);
      k.curve(bx + len * 0.3, by - len * 0.28, bx + len * 0.75, by - len * 0.55, bx + len * 0.55, by - len * 1.05, 6);
    }
    if (p.horns === 'ibex') {
      const len = p.skull, cx = bx + len * 0.3, cy = by - len * 0.3;
      k.curve(cx, cy, cx - len * 0.2, cy - len * 1.9, cx - len * 1.25, cy - len * 0.6, 8);
      k.seam(c => {
        for (let i = 1; i < 9; i++) {
          const t = i / 9, u = 1 - t;
          const x = u * u * cx + 2 * u * t * (cx - len * 0.2) + t * t * (cx - len * 1.25);
          const y = u * u * cy + 2 * u * t * (cy - len * 1.9) + t * t * (cy - len * 0.6);
          c.moveTo(x - 3, y - 3); c.lineTo(x + 3, y + 3);
        }
      }, 1.3);
    }
    mammalSkull(k, bx, by, p.skull, p);
    if (p.horns === 'rhino') {
      const len = p.skull, h = len * 0.5;
      k.shape(c => { c.moveTo(bx + len * 0.72, by - h * 0.28); c.quadraticCurveTo(bx + len * 0.92, by - h * 1.2, bx + len * 0.95, by - h * 1.9); c.lineTo(bx + len * 0.97, by - h * 0.1); });
      k.shape(c => { c.moveTo(bx + len * 0.5, by - h * 0.48); c.quadraticCurveTo(bx + len * 0.62, by - h * 1.1, bx + len * 0.66, by - h * 1.3); c.lineTo(bx + len * 0.72, by - h * 0.38); });
    }
    if (p.tusks) {
      const len = p.skull;
      k.curve(bx + len * 0.8, by + len * 0.3, bx + len * 1.15, by + len * 1.6, bx + len * 1.35, by + len * 0.7, 9);
    }

    hind(0);
    front(0);
  }

  function birdBeak(k, cx, cy, R, [len, depth, hook]) {
    k.shape(c => {
      c.moveTo(cx + R * 0.6, cy - R * 0.45 * depth);
      c.quadraticCurveTo(cx + R * (0.8 + len * 0.75), cy - R * (0.35 * depth + 0.25 * hook), cx + R * (0.8 + len), cy + R * (0.15 + hook));
      c.quadraticCurveTo(cx + R * (0.8 + len * 0.5), cy + R * 0.5 * depth, cx + R * 0.55, cy + R * 0.55 * depth);
    });
    k.seam(c => { c.moveTo(cx + R * 0.7, cy + R * 0.1 * depth); c.lineTo(cx + R * (0.75 + len * 0.85), cy + R * (0.1 + hook * 0.7)); });
    k.hole(cx + R * (0.9 + len * 0.15), cy - R * 0.1 * depth, R * 0.12, R * 0.07);
  }

  function drawBird(k, p) {
    const { ctx } = k;
    const G = 222, L = 80 * (p.legs ?? 1), body = p.body ?? 1, t = p.tilt ?? 0.3;
    const hx = 116, hy = G - L - 6;
    const ct = Math.cos(t), st = Math.sin(t);
    const toWorld = (x, y) => [hx + (x * ct + y * st) * body, hy + (-x * st + y * ct) * body];

    const leg = dx => {
      const foot = [hx + 6 + dx, G - 3];
      k.chain([[hx + dx, hy], [hx + 16 + dx, hy + L * 0.32], [hx - 4 + dx, hy + L * 0.7], foot], 4.5);
      k.bone(...foot, foot[0] + 20, G, 2.6);
      k.bone(...foot, foot[0] - 10, G, 2.6);
    };
    k.faint(() => leg(10));

    // the body, tipped up by `tilt`
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(-t);
    ctx.scale(body, body);
    const tl = p.tail ?? 1;
    k.vert(k.path(-30, 0, -40 * tl, -2, -48 * tl, 6, 4, 3.5, 2.4));
    k.shape(c => { c.moveTo(-48 * tl, 2); c.lineTo(-62 * tl, -8); c.lineTo(-56 * tl, 12); });
    const back = k.path(-30, -2, 6, -12, 42, -10, 10, 4, 4.2);
    k.ribs(back.slice(4, 9), 30, 3);
    k.shape(c => { c.moveTo(-34, -4); c.quadraticCurveTo(-8, -16, 12, -4); c.lineTo(-2, 8); c.quadraticCurveTo(-20, 12, -34, -4); });
    k.hole(-12, 1, 3);
    k.vert(back);
    // breastbone with its keel
    k.shape(c => { c.moveTo(2, 28); c.lineTo(48, 16); c.lineTo(44, 30); c.quadraticCurveTo(28, 52, 8, 46); });
    k.bone(42, -8, 46, 18, 4);
    // folded wing
    k.chain([[40, -8], [10, 5], [-22, -5]], 4.5);
    k.chain([[-22, -5], [-44, 4]], 3);
    ctx.restore();

    // neck and skull stay upright whatever the body does
    const [sx, sy] = toWorld(44, -10);
    const n = p.neck ?? 1;
    const [bx, by] = [sx + 8, sy - 44 * n];
    k.vert(k.path(sx, sy, sx + 24, sy - 18 * n, bx, by, 8, 4.2, 3.4));
    const R = p.R;
    const cx = bx + R * 0.45, cy = by - R * 0.45;
    birdBeak(k, cx, cy, R, p.beak);
    k.shape(c => c.arc(cx, cy, R, 0, Math.PI * 2));
    k.hole(cx + R * 0.15, cy - R * 0.05, R * 0.45);

    leg(0);
  }

  function drawDolphin(k) {
    // tail flukes
    k.shape(c => { c.moveTo(34, 128); c.quadraticCurveTo(20, 108, 6, 104); c.quadraticCurveTo(14, 124, 10, 128); c.quadraticCurveTo(14, 134, 6, 152); c.quadraticCurveTo(20, 148, 34, 128); });
    const spine = k.path(32, 128, 110, 108, 180, 122, 24, 2.4, 6.5);
    k.seam(c => spine.forEach(([x, y, r]) => { c.moveTo(x, y); c.lineTo(x - 3, y - r - 7); }), 2.2);
    k.seam(c => spine.slice(2, 12).forEach(([x, y, r]) => { c.moveTo(x, y); c.lineTo(x - 2, y + r + 6); }), 2);
    k.ribs(spine.slice(15, 22), 36, 3);
    k.vert(spine);
    // flipper: arm bones fanning into fingers
    k.chain([[172, 140], [166, 160]], 5);
    for (const [dx, dy] of [[-22, 30], [-14, 36], [-6, 38]]) k.chain([[166, 160], [166 + dx * 0.55, 160 + dy * 0.55], [166 + dx, 160 + dy]], 2.6);
    // long, thin, slightly upturned beak
    k.shape(c => { c.moveTo(196, 112); c.quadraticCurveTo(222, 118, 248, 116); c.lineTo(248, 121); c.quadraticCurveTo(222, 128, 196, 132); });
    k.seam(c => { for (let x = 202; x < 246; x += 5) { c.moveTo(x, 123); c.lineTo(x, 127); } }, 1.2);
    k.shape(c => { c.moveTo(172, 120); c.quadraticCurveTo(178, 92, 202, 104); c.quadraticCurveTo(212, 116, 204, 132); c.quadraticCurveTo(186, 140, 172, 120); });
    k.hole(192, 118, 6);
    k.hole(193, 104, 3);
  }

  function drawSeaCow(k) {
    // forked whale-like tail
    k.shape(c => { c.moveTo(34, 120); c.quadraticCurveTo(14, 96, 2, 86); c.quadraticCurveTo(12, 112, 14, 122); c.quadraticCurveTo(12, 134, 2, 160); c.quadraticCurveTo(16, 146, 34, 124); });
    const spine = k.path(30, 122, 110, 86, 172, 108, 22, 3, 8);
    k.seam(c => spine.forEach(([x, y, r]) => { c.moveTo(x, y); c.lineTo(x - 3, y - r - 7); }), 2.4);
    k.ribs(spine.slice(9, 21), 58, 6);
    k.vert(spine);
    k.chain([[166, 120], [176, 150], [188, 170]], 6);
    for (const dx of [0, 6, 12]) k.bone(188, 170, 194 + dx, 190 - dx * 0.3, 2.6);
    // blunt skull with a snout bent down to graze
    k.ctx.save();
    k.ctx.translate(176, 104);
    k.ctx.rotate(0.45);
    mammalSkull(k, 0, 0, 62, { snout: 0.55 });
    k.ctx.restore();
  }

  function drawSeal(k, p) {
    const G = 222;
    const up = p.upright;
    const hx = 72, hy = up ? 182 : 186;
    const sx = 160, sy = up ? 140 : 172;
    const bx = up ? 182 : 186, by = up ? 104 : 150;
    // hind flippers stretched back
    k.chain([[hx - 4, hy + 4], [hx - 20, hy + 16]], 5);
    for (const [dx, dy] of [[-44, -14], [-48, -2], [-48, 10], [-42, 22]]) k.chain([[hx - 20, hy + 16], [hx - 20 + dx * 0.5, hy + 16 + dy * 0.5], [hx - 20 + dx, hy + 16 + dy]], 2.6);
    const spine = k.path(hx, hy, (hx + sx) / 2 - 10, Math.min(hy, sy) - 24, sx, sy, 15, 4, 5.5);
    k.ribs(spine.slice(6, 14), up ? 36 : 30, 3.2);
    k.shape(c => { c.moveTo(hx - 12, hy - 6); c.quadraticCurveTo(hx + 8, hy - 12, hx + 18, hy - 2); c.lineTo(hx + 4, hy + 10); });
    k.vert(spine);
    k.vert(k.path(sx, sy, sx + 22, sy - 10, bx, by, 7, 5, 4));
    mammalSkull(k, bx, by, 46, { snout: 0.48 });
    // front flipper
    const elbow = [sx + 10, sy + (G - sy) * 0.4], wrist = [sx + 18, G - 10];
    k.chain([[sx - 2, sy + 6], elbow, wrist], 6);
    for (const dx of [8, 16, 24, 32]) k.chain([wrist, [wrist[0] + dx * 0.5, G - 4], [wrist[0] + dx, G - 1]], 2.6);
  }

  function drawFrog(k) {
    // seen from above, legs folded under it
    const legs = () => {
      k.chain([[116, 202], [70, 178], [86, 232], [38, 244]], 5);
      for (const [dx, dy] of [[-20, -10], [-24, 0], [-20, 9]]) k.bone(38, 244, 38 + dx, 244 + dy, 2.2);
      k.chain([[104, 96], [72, 112], [64, 146]], 4.5);
      for (const [dx, dy] of [[-12, 12], [-4, 16], [4, 14]]) k.bone(64, 146, 64 + dx, 146 + dy, 2.2);
      k.bone(98, 150, 116, 204, 5); // hip bone
    };
    legs();
    k.mirror(legs);
    k.bone(128, 150, 128, 206, 5); // tail rod
    k.bone(96, 150, 160, 150, 5);
    for (let i = 0; i < 7; i++) {
      const y = 96 + i * 8, w = 24 - i * 1.5;
      k.bone(128 - w, y, 128 + w, y, 2.6);
    }
    k.vert(k.path(128, 92, 128, 120, 128, 146, 8, 5, 4.5));
    k.shape(c => { c.moveTo(78, 86); c.quadraticCurveTo(82, 30, 128, 28); c.quadraticCurveTo(174, 30, 178, 86); c.quadraticCurveTo(128, 98, 78, 86); });
    k.hole(106, 60, 16, 19);
    k.hole(150, 60, 16, 19);
  }

  function drawTortoise(k) {
    const G = 222;
    k.faint(() => { k.chain([[100, 170], [90, 198], [96, G]], 7); k.chain([[160, 170], [172, 198], [168, G]], 7); });
    k.vert(k.path(40, 178, 34, 184, 26, 194, 4, 3.5, 2));
    // the shell is bone too: ribs and spine fused into plates
    k.shape(c => { c.moveTo(38, 180); c.quadraticCurveTo(46, 62, 124, 58); c.quadraticCurveTo(204, 62, 212, 180); c.lineTo(38, 180); }, 3);
    k.seam(c => {
      c.moveTo(56, 176); c.quadraticCurveTo(64, 96, 125, 92); c.quadraticCurveTo(188, 96, 196, 176);
      for (const x of [74, 104, 146, 176]) { const top = 62 + Math.abs(x - 125) * 0.45; c.moveTo(x, top + 8); c.lineTo(x + (x - 125) * 0.12, 176); }
      for (const x of [100, 150]) { c.moveTo(x, 64); c.lineTo(x, 92); }
    }, 2);
    k.vert(k.path(200, 150, 228, 140, 222, 108, 7, 5, 4));
    // small beaked skull
    k.shape(c => { c.moveTo(212, 108); c.quadraticCurveTo(220, 84, 238, 92); c.quadraticCurveTo(252, 100, 248, 112); c.lineTo(222, 118); });
    k.hole(232, 99, 5);
    k.chain([[76, 172], [66, 198], [72, G]], 7.5);
    k.chain([[186, 172], [198, 198], [192, G]], 7.5);
  }

  function drawButterfly(k) {
    // an insect has no bones, just a dried husk: the veins of its wings
    const { ctx } = k;
    const wing = () => {
      const fore = [[118, 96], [70, 30], [26, 42], [24, 84], [52, 112], [118, 118]];
      const hind = [[118, 122], [56, 124], [40, 168], [60, 206], [96, 214], [120, 160]];
      for (const pts of [fore, hind]) {
        ctx.beginPath();
        ctx.moveTo(...pts[0]);
        for (let i = 1; i < pts.length; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + (pts[i + 1] ?? pts[0])[0]) / 2, (pts[i][1] + (pts[i + 1] ?? pts[0])[1]) / 2);
        ctx.closePath();
        ctx.fillStyle = 'rgba(242, 239, 232, 0.28)'; ctx.fill();
        ctx.strokeStyle = BONE_LINE; ctx.lineWidth = 5; ctx.stroke();
        ctx.strokeStyle = BONE; ctx.lineWidth = 2.5; ctx.stroke();
      }
      for (const [x, y] of [[64, 36], [36, 50], [28, 78], [48, 104], [84, 112]]) k.curve(118, 104, (118 + x) / 2, (104 + y) / 2 + 6, x, y, 1.8);
      for (const [x, y] of [[56, 132], [46, 168], [62, 198], [94, 206]]) k.curve(118, 128, (118 + x) / 2, (128 + y) / 2 - 4, x, y, 1.8);
      k.curve(124, 62, 110, 30, 96, 18, 1.6);
      k.hole(96, 18, 4.5);
    };
    wing();
    k.mirror(wing);
    k.vert(k.path(128, 66, 128, 120, 128, 176, 10, 6, 3));
  }

  const DRAW = { quad: drawQuad, bird: drawBird, dolphin: drawDolphin, seacow: drawSeaCow, seal: drawSeal, frog: drawFrog, tortoise: drawTortoise, butterfly: drawButterfly };

  function canvas(name) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const sk = SKELETONS[name];
    DRAW[sk.type](boneKit(c.getContext('2d')), sk);
    return c;
  }

  // ---------- the living animals, for once they've been brought back ----------
  // Each is drawn facing right like the skeletons. Only the baiji so far; others show their skeleton until drawn.
  function drawAliveBaiji(ctx) {
    // the same baiji as on baiji.html (drawn there in a 300 x 130 box, beak to the left), turned to face right
    ctx.translate(256, 0); ctx.scale(-1, 1);
    ctx.translate(8, 76); ctx.scale(0.8, 0.8);
    const fill = (d, style) => { ctx.fillStyle = style; ctx.fill(new Path2D(d)); };
    const skin = ctx.createLinearGradient(0, 36, 0, 102);
    skin.addColorStop(0, '#8f9ca6'); skin.addColorStop(0.55, '#c9d2d8'); skin.addColorStop(1, '#f3f6f7');
    // a dark rim round the whole animal, so it reads against the glass
    ctx.save(); ctx.strokeStyle = 'rgba(30, 36, 42, 0.55)'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    for (const d of ['M8 60 Q 30 64 58 64 Q 74 46 110 42 Q 170 36 228 54 Q 252 62 266 70 Q 252 82 228 88 Q 170 102 112 96 Q 78 92 60 76 Q 32 74 10 66 Z',
                     'M258 72 Q 280 52 298 48 Q 290 66 296 72 Q 290 80 298 98 Q 280 92 258 74 Z']) ctx.stroke(new Path2D(d));
    ctx.restore();
    fill('M128 86 Q 126 104 112 114 Q 132 110 146 90 Z', '#7d8a94');                                     // far flipper
    fill('M8 60 Q 30 64 58 64 Q 74 46 110 42 Q 170 36 228 54 Q 252 62 266 70 Q 252 82 228 88 Q 170 102 112 96 Q 78 92 60 76 Q 32 74 10 66 Z', skin); // long beak, round head, slim body
    fill('M176 44 Q 192 26 206 22 Q 202 38 210 50 Z', '#8f9ca6');                                        // low dorsal fin
    fill('M118 84 Q 122 106 140 118 Q 146 100 140 86 Z', '#a3afb8');                                     // near flipper
    fill('M258 72 Q 280 52 298 48 Q 290 66 296 72 Q 290 80 298 98 Q 280 92 258 74 Z', '#8f9ca6');       // tail flukes
    ctx.fillStyle = '#2a2f33'; ctx.beginPath(); ctx.arc(72, 62, 2.6, 0, Math.PI * 2); ctx.fill();       // tiny eye
    ctx.strokeStyle = '#7d8a94'; ctx.lineWidth = 1.5; ctx.stroke(new Path2D('M14 64 Q 40 68 62 70')); // mouth line
  }
  const ALIVE = { 'Baiji (Yangtze River Dolphin)': drawAliveBaiji };

  function alive(name) {
    if (!ALIVE[name]) return null;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    ALIVE[name](c.getContext('2d'));
    return c;
  }
  // ---------- the hand-drawn pictures (animalart.js) ----------
  // Every animal has a drawing of its skeleton and one of it alive. Its skeleton shows until every question
  // about it has been answered; then it comes back to life. (Needs questions.js, and animalart.js for the drawings.)
  const unlocked = name => !!(window.QA && QA.progress(QA.idOf(name)).done);
  // the drawing this animal should show right now, as a picture address, or null if there isn't one
  function url(name) {
    const a = window.AnimalArt && AnimalArt[name];
    return a ? (unlocked(name) ? a.alive : a.skeleton) : null;
  }
  // what an animal's block shows, on a canvas: its drawing once loaded (the canvas has a .ready promise for that);
  // without the drawings, the bones drawn above (or the baiji drawn alive)
  function art(name) {
    const src = url(name);
    if (!src) return (unlocked(name) && alive(name)) || canvas(name);
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    c.ready = new Promise(done => {
      const img = new Image();
      img.onload = () => { c.getContext('2d').drawImage(img, 0, 0, 256, 256); done(); };
      img.src = src;
    });
    return c;
  }
  // a three.js texture of art(name) that refreshes itself once the drawing has loaded
  function texture(THREE, name) {
    const c = art(name);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    if (c.ready) c.ready.then(() => { tex.needsUpdate = true; });
    return tex;
  }

  return { SKELETONS, canvas, alive, art, url, texture };
})();
