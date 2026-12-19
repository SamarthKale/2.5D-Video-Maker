// Night Shift costume kit, plugged into draw.ts (nsBack / nsBody / nsSkin / nsHair).
// Body space: head centre (128,112) r 80, body about x 70-186, y 185-312.
import type { CharSpec } from './draw';
type G = CanvasRenderingContext2D;
type HP = (g: G, s: CharSpec, x: number, y: number, r: number, k?: number) => void;
const HAIRC = '#17111A', HAIRHI = '#3D3048';
const isMeera = (s: CharSpec) => s.ns === 'meera' || s.ns === 'zombie';
const dead = (s: CharSpec) => s.ns === 'zombie' || s.ns === 'infected';

export function nsBack(g: G, s: CharSpec, line: string) {
  if (!isMeera(s)) return;
  // long hair falling behind the shoulders
  g.save();
  g.translate(128 + (s.headDX ?? 0) + (s.bodyX ?? 0), 190 + (s.headDY ?? 0) + (s.bodyY ?? 0)); g.rotate((s.headRot ?? 0) * 0.7); g.translate(-128, -190);
  g.fillStyle = HAIRC; g.strokeStyle = line; g.lineWidth = 7; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(52, 80); g.bezierCurveTo(14, 160, 26, 250, 44, 302);
  if (s.ns === 'zombie') { g.lineTo(66, 276); g.lineTo(82, 306); g.lineTo(100, 270); g.lineTo(128, 292); g.lineTo(156, 270); g.lineTo(174, 306); g.lineTo(190, 276); g.lineTo(212, 302); }
  else { g.quadraticCurveTo(128, 318, 212, 302); }
  g.bezierCurveTo(230, 250, 242, 160, 204, 80); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = HAIRHI; g.lineWidth = 3;
  for (const [x, d] of [[46, -6], [58, -2], [198, 2], [210, 6]]) { g.beginPath(); g.moveTo(x, 150); g.quadraticCurveTo(x + d * 2, 215, x + d, 280); g.stroke(); }
  g.restore();
}

export function nsBody(g: G, s: CharSpec, line: string, bodyPath: (g: G, s: CharSpec) => void) {
  if (!s.ns) return;
  g.save(); bodyPath(g, s); g.clip();
  if (s.ns === 'aarav') {
    // mustard hoodie: kangaroo pocket, drawstrings, ribbed hem, a folded hood at the neck
    g.fillStyle = '#C98A12'; g.fillRect(50, 292, 160, 30);
    g.strokeStyle = 'rgba(70,40,0,0.45)'; g.lineWidth = 2; for (let x = 60; x < 200; x += 9) { g.beginPath(); g.moveTo(x, 294); g.lineTo(x, 318); g.stroke(); }
    g.fillStyle = '#DA9A18'; g.strokeStyle = line; g.lineWidth = 4;
    g.beginPath(); g.moveTo(96, 250); g.lineTo(160, 250); g.lineTo(176, 291); g.lineTo(80, 291); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#B97E0E'; g.beginPath(); g.ellipse(128, 195, 50, 20, 0, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = '#FFF3D0'; g.lineWidth = 4; g.lineCap = 'round';
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(128 + k * 14, 210); g.quadraticCurveTo(128 + k * 19, 230, 128 + k * 13, 246); g.stroke(); }
    g.strokeStyle = 'rgba(90,50,0,0.35)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(84, 225); g.quadraticCurveTo(98, 238, 92, 258); g.moveTo(172, 225); g.quadraticCurveTo(160, 240, 166, 260); g.stroke();
  } else if (isMeera(s)) {
    // teal block-print kurti: booti repeat, ivory yoke and hem band, a dupatta across the body
    g.fillStyle = 'rgba(255,240,205,0.75)';
    for (let y = 208, r = 0; y < 310; y += 22, r++) for (let x = 62 + (r % 2) * 13; x < 200; x += 26) for (let p = 0; p < 4; p++) { g.beginPath(); g.ellipse(x + Math.cos(p * 1.571) * 4, y + Math.sin(p * 1.571) * 4, 3.4, 2.2, p * 1.571, 0, 7); g.fill(); }
    g.fillStyle = '#E8B03C'; g.fillRect(50, 296, 160, 9); g.fillStyle = '#9A2E3C'; g.fillRect(50, 305, 160, 16);
    g.fillStyle = '#F4EBD6'; g.strokeStyle = line; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(66, 190); g.quadraticCurveTo(108, 236, 190, 286); g.lineTo(196, 252); g.quadraticCurveTo(140, 214, 100, 182); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#C8455A'; g.lineWidth = 3; g.beginPath(); g.moveTo(72, 198); g.quadraticCurveTo(116, 240, 190, 278); g.stroke();
    if (s.ns === 'zombie') {
      for (const [x, y, rx, ry] of [[104, 262, 26, 18], [156, 226, 17, 25], [84, 292, 20, 12], [140, 300, 30, 11]]) { g.fillStyle = 'rgba(78,8,16,0.78)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0.4, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(30,40,30,0.22)'; g.fillRect(50, 170, 160, 150);
    }
  } else if (s.ns === 'goon') {
    const k = s.goonK ?? 0;
    if (k === 0) { // the boss: red shirt open at the collar, a gold chain on the chest
      g.fillStyle = '#F2D8C8'; g.beginPath(); g.moveTo(104, 186); g.lineTo(128, 236); g.lineTo(152, 186); g.closePath(); g.fill();
      g.strokeStyle = '#E8B828'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(108, 192); g.quadraticCurveTo(128, 236, 148, 192); g.stroke();
      g.fillStyle = '#7A1418'; g.strokeStyle = line; g.lineWidth = 3.5;
      for (const k2 of [-1, 1]) { g.beginPath(); g.moveTo(128 + k2 * 26, 184); g.lineTo(128 + k2 * 4, 232); g.lineTo(128 + k2 * 40, 204); g.closePath(); g.fill(); g.stroke(); }
      g.fillStyle = '#F4E6D0'; for (let y = 246; y < 310; y += 20) { g.beginPath(); g.arc(128, y, 3.6, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(40,0,0,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(128, 236); g.lineTo(128, 320); g.stroke();
    } else if (k === 1) { // check shirt
      g.strokeStyle = 'rgba(20,30,60,0.55)'; g.lineWidth = 5; for (let x = 54; x < 210; x += 20) { g.beginPath(); g.moveTo(x, 180); g.lineTo(x, 320); g.stroke(); }
      for (let y = 190; y < 320; y += 20) { g.beginPath(); g.moveTo(50, y); g.lineTo(210, y); g.stroke(); }
      g.strokeStyle = 'rgba(255,240,220,0.3)'; g.lineWidth = 2; for (let x = 64; x < 210; x += 20) { g.beginPath(); g.moveTo(x, 180); g.lineTo(x, 320); g.stroke(); }
    } else if (k === 2) { // black vest over a white vest: bare arms read as muscle
      g.fillStyle = '#EDE6DA'; g.beginPath(); g.moveTo(96, 182); g.quadraticCurveTo(128, 230, 160, 182); g.lineTo(150, 320); g.lineTo(106, 320); g.closePath(); g.fill();
      g.strokeStyle = line; g.lineWidth = 3; g.stroke();
      g.strokeStyle = '#E8B828'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(112, 192); g.quadraticCurveTo(128, 222, 144, 192); g.stroke();
    } else { // striped tee
      g.fillStyle = 'rgba(240,232,214,0.85)'; for (let y = 196; y < 320; y += 22) g.fillRect(50, y, 160, 8);
    }
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(50, 300, 160, 22);
  } else if (s.ns === 'infected') {
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2.5; for (let y = 215; y < 310; y += 17) { g.beginPath(); g.moveTo(50, y); g.lineTo(210, y + 8); g.stroke(); }
    g.fillStyle = 'rgba(86,8,14,0.75)'; g.beginPath(); g.ellipse(118, 218, 34, 25, -0.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(152, 275, 18, 22, 0.3, 0, 7); g.fill();
  }
  g.restore();
}

export function nsSkin(g: G, s: CharSpec, hx: number, hy: number, r: number, headPath: HP) {
  if (!dead(s)) return;
  g.save(); headPath(g, s, hx, hy, r - 4); g.clip();
  const side = s.shadeSide ?? 1;
  g.fillStyle = '#4E7C58'; g.fillRect(hx - 120, hy - 120, 240, 240);
  g.filter = 'blur(13px)'; g.fillStyle = s.ns === 'zombie' ? '#8FBE84' : '#8DAE7E';
  headPath(g, s, hx - side * 0.34 * r, hy - 0.2 * r, r); g.fill();
  g.fillStyle = 'rgba(70,40,90,0.34)';
  for (const k of [-1, 1]) { g.beginPath(); g.ellipse(hx + k * 25, hy - 4, 26, 27, 0, 0, 7); g.fill(); }
  g.filter = 'none';
  g.strokeStyle = 'rgba(52,44,82,0.7)'; g.lineCap = 'round'; g.lineWidth = 2.6;
  for (const pts of [[[-76, 30], [-52, 38], [-38, 54]], [[-52, 38], [-58, 62]], [[74, 14], [54, 32], [56, 58], [40, 70]], [[54, 32], [70, 50]], [[30, -74], [36, -52], [58, -42]], [[36, -52], [20, -38]]]) {
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(hx + x, hy + y) : g.moveTo(hx + x, hy + y))); g.stroke();
  }
  g.restore();
}

export function nsHair(g: G, s: CharSpec, hx: number, hy: number, r: number, line: string, headPath: HP) {
  if (!s.ns || s.ns === 'infected') return;
  if (s.ns === 'goon') { // stubble on the jaw, a scar on the boss
    g.save(); headPath(g, s, hx, hy, r - 4); g.clip();
    if (s.goonK === 2 || s.goonK === 0) { g.fillStyle = 'rgba(40,30,40,0.5)'; for (let i = 0; i < 70; i++) { const a = 0.35 + (i * 0.618 % 1) * 2.45, d = r * (0.62 + ((i * 0.37) % 1) * 0.3); g.beginPath(); g.arc(hx + Math.cos(a) * d, hy + Math.sin(a) * d * 0.9, 1.6, 0, 7); g.fill(); } }
    if (s.goonK === 0) { g.strokeStyle = '#B85060'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx - 58, hy - 30); g.lineTo(hx - 40, hy + 6); g.stroke(); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(hx - 58 + i * 7 - 6, hy - 22 + i * 11); g.lineTo(hx - 58 + i * 7 + 6, hy - 26 + i * 11); g.stroke(); } }
    g.restore(); return;
  }
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  if (isMeera(s)) {
    g.fillStyle = HAIRC; g.strokeStyle = line; g.lineWidth = 6;
    g.beginPath(); g.moveTo(hx - 86, hy + 20);
    g.bezierCurveTo(hx - 104, hy - 116, hx + 104, hy - 116, hx + 86, hy + 20);
    g.bezierCurveTo(hx + 76, hy - 30, hx + 50, hy - 62, hx + 2, hy - 66);
    g.bezierCurveTo(hx - 48, hy - 62, hx - 76, hy - 30, hx - 86, hy + 20);
    g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = HAIRHI; g.lineWidth = 3.4;
    g.beginPath(); g.arc(hx - 4, hy - 8, 78, -2.5, -1.75); g.stroke(); g.beginPath(); g.arc(hx + 4, hy - 8, 77, -1.35, -0.65); g.stroke();
    if (s.ns === 'zombie') { // loose strands over the face
      g.strokeStyle = HAIRC; g.lineWidth = 5;
      for (const [a, b, c, d] of [[-40, -58, -66, 46], [52, -52, 74, 60], [30, -60, 58, -6]]) { g.beginPath(); g.moveTo(hx + a, hy + b); g.quadraticCurveTo(hx + a * 1.35, hy + (b + d) / 2, hx + c, hy + d); g.stroke(); }
    }
    // bindi and the gold nose ring (she still has it in as a zombie)
    g.fillStyle = s.ns === 'zombie' ? '#4E0C16' : '#8E1426'; g.beginPath(); g.arc(hx + (s.turn ?? 0) * 40, hy - 56, 5, 0, 7); g.fill();
    g.strokeStyle = '#F0B628'; g.lineWidth = 3.6; g.beginPath(); g.arc(hx + 12 + (s.turn ?? 0) * 44, hy + 4, 6.5, -0.7, 2.6); g.stroke();
  } else {
    g.fillStyle = HAIRC; g.strokeStyle = line; g.lineWidth = 6;
    g.beginPath(); g.moveTo(hx - 82, hy - 4);
    g.bezierCurveTo(hx - 104, hy - 80, hx - 60, hy - 112, hx - 30, hy - 98);
    g.quadraticCurveTo(hx - 6, hy - 128, hx + 26, hy - 100);
    g.quadraticCurveTo(hx + 66, hy - 118, hx + 74, hy - 72);
    g.quadraticCurveTo(hx + 102, hy - 54, hx + 82, hy - 4);
    g.quadraticCurveTo(hx + 72, hy - 48, hx + 50, hy - 52);
    g.quadraticCurveTo(hx + 38, hy - 34, hx + 16, hy - 58);
    g.quadraticCurveTo(hx - 4, hy - 32, hx - 28, hy - 58);
    g.quadraticCurveTo(hx - 48, hy - 36, hx - 60, hy - 50);
    g.quadraticCurveTo(hx - 76, hy - 38, hx - 82, hy - 4);
    g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = HAIRHI; g.lineWidth = 3.4;
    g.beginPath(); g.moveTo(hx - 58, hy - 76); g.quadraticCurveTo(hx - 36, hy - 94, hx - 12, hy - 84); g.moveTo(hx + 22, hy - 88); g.quadraticCurveTo(hx + 44, hy - 94, hx + 58, hy - 74); g.stroke();
  }
  g.restore();
  void r; void headPath;
}

// a bite on the screen-right wrist, drawn over the arm just above the mitten
export function nsBite(g: G, s: CharSpec, rx: number, ry: number) {
  if (!s.bite) return;
  const sx = 166, sy = 220, x = rx + (sx - rx) * 0.26, y = ry + (sy - ry) * 0.26;
  g.save(); g.translate(x, y); g.rotate(Math.atan2(ry - sy, rx - sx));
  g.fillStyle = '#B5121E'; g.strokeStyle = '#3A0408'; g.lineWidth = 2.5;
  g.beginPath(); g.ellipse(0, 0, 15, 11, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#FFF4E6'; for (let i = 0; i < 4; i++) for (const k of [-1, 1]) { g.beginPath(); g.arc(-7.5 + i * 5, k * 6, 2, 0, 7); g.fill(); }
  g.restore();
}
