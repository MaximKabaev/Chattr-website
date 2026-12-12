// Run from frontend with @napi-rs/canvas 1.2.1 available and FFmpeg on PATH.
// The renderer is only used to author the video. No drawing code ships to the browser.
// npm install --prefix scripts/alpine && node scripts/alpine/render.mjs
import { createCanvas, loadImage, Path2D } from "@napi-rs/canvas";
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
const { PI, cos, sin, pow } = Math;
const W = 1672,
  H = 940,
  FPS = 24,
  seconds = 8,
  cut = 7.25;
const canvas = createCanvas(W, H),
  ctx = canvas.getContext("2d");
let g = ctx;
const tau = PI * 2;
function poly(col, ...points) {
  g.fillStyle = col;
  g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
  g.fill();
}
function line(col, w, ...points) {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.stroke();
}
function oval(col, x, y, w, h, rot = 0) {
  g.beginPath();
  g.ellipse(x, y, w, h, rot, 0, tau);
  g.fillStyle = col;
  g.fill();
}
function box(col, x, y, w, h, r = 0) {
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
// Highlights, midtones and occlusion colours for each material.
const outfits = [
  {
    j: ["#ffb53b", "#ed5716", "#a43112", "#712615"],
    p: ["#b19658", "#635f3e", "#3e4432", "#292e26"],
    b: ["#998653", "#455743", "#213e33", "#172d28"],
  },
  {
    j: ["#fff9b3", "#ffce40", "#d0921f", "#ac691b"],
    p: ["#ffe4a2", "#c5a263", "#907044", "#624b32"],
    b: ["#fff6bf", "#efd296", "#b48d56", "#775536"],
  },
];
function trail(t, who) {
  const u = t / seconds;
  // Perspective shortens successive steps along the diagonal stretch of trail.
  const scale = 1 / (1 + 0.55 * u);
  const distance = Math.log1p(0.55 * u) / Math.log1p(0.55);
  const cross = (who ? 1 : -1) * 26 * scale;
  return {
    x: 1260 + 102 * distance + cross,
    y: 736 - 56 * distance + cross * 0.18,
    scale: scale * (who ? 0.937 : 1),
  };
}

function footprint(time, who, side) {
  const ground = trail(time, who);
  return { ...ground, x: ground.x + side * 11.7 * ground.scale };
}

// A step is defined by two ground coordinates, independent of the moving hips.
// Only interpolate between them after the supporting foot has left the ground.
function footPose(t, who, side, period, offset, body, sway, hip) {
  const shift = offset + (side === 1 ? 0.5 : 0);
  const cycle = t / period + shift;
  const index = Math.floor(cycle);
  const stance = 0.58;
  const swing = Math.max(0, (cycle - index - stance) / (1 - stance));
  const contact = (index - shift + stance / 2) * period;
  const from = footprint(contact, who, side);
  const to = footprint(contact + period, who, side);
  const reach = swing * swing * (3 - 2 * swing);
  const bend = sin(PI * swing) ** 2;
  const lift = bend * (12 + 4 * cos(PI * swing));
  const fx = (from.x + (to.x - from.x) * reach - body.x) / body.scale;
  const fy = (from.y + (to.y - from.y) * reach - body.y) / body.scale - lift;
  const bootScale = (from.scale + (to.scale - from.scale) * reach) / body.scale;
  const knee = [
    side * 9.6 + sway * 0.55 + (fx - side * 10) * 0.35 + bend * 1.8,
    hip * 0.53 + fy * 0.3 - 4 - 3 * bend,
  ];
  return { side, fx, fy, knee, lift, swing, bootScale, index };
}

function gait(t, who) {
  const body = trail(t, who);
  const period = who ? 1.01 : 1.06;
  const offset = who ? 0.43 : 0;
  const phase = (t / period + offset) * tau;
  const sway = -2.1 * sin(phase - 0.25);
  const hip = -84 + 1.55 * cos(2 * phase - 0.5);
  const feet = [-1, 1].map((side) =>
    footPose(t, who, side, period, offset, body, sway, hip),
  );
  return { body, phase, sway, hip, feet };
}

function checkGait() {
  const planted = new Map();
  for (const who of [0, 1]) {
    for (let frame = 0; frame < seconds * FPS; frame++) {
      const t = frame / FPS;
      const { body, feet } = gait(t, who);
      const [left, right] = feet;
      if (right.fx - left.fx < 12 || right.knee[0] - left.knee[0] < 15) {
        throw new Error(`Leg clearance lost for walker ${who} at ${t}s`);
      }
      for (const foot of feet) {
        if (foot.swing > 0) continue;
        const key = [who, foot.side, foot.index].join(":");
        const x = body.x + body.scale * foot.fx;
        const y = body.y + body.scale * foot.fy;
        const size = body.scale * foot.bootScale;
        const first = planted.get(key);
        if (!first) planted.set(key, { x, y, size });
        else if (Math.hypot(x - first.x, y - first.y, size - first.size) > 1e-6)
          throw new Error(`Foot moved during stance: ${key} at ${t}s`);
      }
    }
  }
}
function limb(a, b, r, s, p) {
  const [x, y] = a,
    [X, Y] = b;
  poly(p[2], [x - r, y], [x + r, y], [X + s, Y], [X - s, Y]);
  poly(p[1], [x - r, y], [x + r * 0.33, y], [X + s * 0.5, Y], [X - s, Y]);
  poly(p[0], [x - r, y], [x - r * 0.5, y], [X - s * 0.82, Y - 2], [X - s, Y]);
  oval(p[1], x - 1, y, r - 0.9, r * 0.7);
}
function walker(t, who) {
  const { j, p, b } = outfits[who];
  const { body, phase, sway, hip, feet } = gait(t, who);
  g.save();
  g.translate(body.x, body.y);
  g.scale(body.scale, body.scale);
  oval("#47371d47", 19, 2, 37, 5, 0.07);
  oval("#312e2450", 10, 1, 24, 3, 0.07);
  for (const { fx, fy, lift } of feet)
    oval("#2c291e75", fx + 2, fy + lift, 8, 2.2);
  // Keep the same drawing order through both heel strikes.
  for (const { side, fx, fy, knee, lift, swing, bootScale } of feet) {
    const thigh = [side * 8.6 + sway, hip - 3];
    limb(thigh, knee, 9.6, 7.5, p);
    limb(knee, [fx, fy - 11], 7.6, 5.6, p);
    const [kx, ky] = knee;
    poly(
      p[2],
      [kx - 7, ky - 5],
      [kx + 6, ky],
      [kx - 5, ky - 2],
      [kx + 2, ky + 4],
      [kx - 7, ky + 1],
    );
    line(p[3], 1.2, [kx + 6, ky + 1], [fx + 4.6, fy - 10]);
    line(p[0], 1.3, [fx - 5, fy - 14], [fx, fy - 16]);
    g.save();
    g.translate(fx, fy);
    g.scale(bootScale, bootScale);
    g.rotate(0.1 * side - 0.19 * sin(PI * swing));
    box("#4d3826", -5.2, -13, 10.7, 12, 2);
    box("#271f1c", -5.4, -6, 11.8, 6, 2);
    box("#866342", -5.2, -10, 4, 6, 1);
    line("#c49150", 1, [-5, -8], [-1, -9], [3, -8]);
    if (lift > 0) {
      const h = 2 + lift * 0.88;
      box("#372b22", -5.2, -h, 11, h, 3);
      for (let yy = -h + 3; yy < -1; yy += 3)
        line("#96754b", 1, [-3, yy], [0, yy + 1], [3, yy]);
    }
    g.restore();
  }
  g.translate(sway, hip);
  g.rotate(0.027 * cos(phase) + 0.035);
  // The upper arms counter-rotate against the legs.
  for (const side of [-1, 1]) {
    const swing = side * cos(phase - 0.25);
    const elbow = [side * (23 + swing * 1.4) + swing * 2.8, -27 - 3 * swing];
    const wrist = [
      side * (24 + 1.5 * sin(phase)) + swing * 6 + 2,
      -1 - 5 * swing * swing - 5 * swing,
    ];
    const [wx, wy] = wrist;
    oval("#af592c", wx, wy + 4, 3.6, 7, 0.12);
    oval("#e8a45c", wx - 1, wy + 3, 2.4, 5);
    limb([side * 16, -57], elbow, 7.4, 7, j);
    limb(elbow, wrist, 7.3, 4.6, j);
    const [ex, ey] = elbow;
    poly(
      j[2],
      [ex - 5, ey - 3],
      [ex + 7, ey - 5],
      [ex - 3, ey + 2],
      [ex + 3, ey + 6],
      [ex - 5, ey + 4],
    );
    line(j[3], 2.8, [wx - 4, wy], [wx + 4, wy - 1]);
  }
  poly(
    j[2],
    [-18, -57],
    [-11, -65],
    [12, -66],
    [19, -55],
    [17, -29],
    [21, -4],
    [18, 2],
    [-19, 2],
    [-21, -3],
    [-17, -19],
  );
  poly(
    j[1],
    [-18, -56],
    [-7, -65],
    [12, -62],
    [11, -16],
    [17, -2],
    [-19, 0],
    [-16, -27],
  );
  line(j[0], 1.7, [-19, -56], [-21, -47], [-19, -43]);
  line(j[3], 2, [-20, 1], [16, 1], [20, -1]);
  // Neck, tousled hair and a trailing ponytail.
  g.save();
  g.translate(4, -78 + 0.55 * cos(phase * 2 - 0.6));
  box("#9d4c26", -6, 3, 13, 12);
  oval("#42291b", 0, -1, 11.5, 13);
  oval("#cf743e", 10, 2, 2.9, 4.4);
  oval("#251f19", 1, -3, 10.9, 11.6);
  if (who) {
    const tip = -23 + 4 * sin(phase + 0.31);
    g.fillStyle = "#3e291b";
    g.fill(
      new Path2D("M-8 -2 Q-17 -1 " + tip + " 14 Q-19 13 -21 17 Q-9 14 -5 2Z"),
    );
    line("#85502a", 1.7, [-7, 0], [-14, 5], [tip + 1, 13]);
    box("#c94b17", -11, -2, 5, 4, 1);
    line("#795033", 2, [-10, -5], [-6, -11], [0, -13]);
  } else {
    for (let i = 0; i < 12; i++) {
      const a = i * 0.32 - 3.48;
      oval(
        i < 6 ? "#54341c" : "#2f2118",
        cos(a) * 10,
        sin(a) * 10 - 2,
        3 + (i % 2),
        3.6,
        i,
      );
    }
    poly(
      "#59331a",
      [-10, -7],
      [-16, -9],
      [-10, -10],
      [-11, -15],
      [-4, -13],
      [-2, -18],
      [2, -13],
    );
    line("#ac692a", 1.4, [-13, -7], [-10, -12], [-7, -11], [-4, -15]);
  }
  g.restore();
  // Backpack with shifting straps, front pocket, seams, buckles and sunlit edge.
  g.save();
  g.translate(-3 + 1.5 * cos(phase), 1.1 * sin(phase * 2 - 0.7));
  g.rotate(0.038 * sin(phase));
  line(b[3], 4, [-17, -51], [-14, -61], [11, -61], [16, -52]);
  box(b[3], -16, -57, 33, 52, 8);
  box(b[1], -15, -56, 29, 48, 7);
  box(b[2], -12, -46, 27, 38, 6);
  box(b[1], -13, -41, 24, 29, 4);
  box(b[2], -11, -32, 24, 23, 3);
  box(b[1], -10, -32, 20, 18, 3);
  box(b[0], -14, -54, 24, 9, 4);
  poly(b[1], [-14, -52], [5, -54], [13, -50], [11, -44], [-14, -45]);
  line(b[0], 1.3, [-14, -45], [-15, -38], [-14, -28]);
  for (const side of [-1, 1]) {
    const x = side * 9;
    line(b[3], 1.4, [x, -45], [x, -34]);
    box("#d19a51", x - 1.5, -39, 3, 4, 0.6);
    line(b[3], 1.4, [x, -8], [x + sin(phase + side) * 2, 4 + side * 3]);
  }
  box(b[3], -18, -28, 6, 17, 2);
  box("#849d85", -17, -33, 4, 11, 1);
  line(b[0], 1, [-8, -30], [6, -30]);
  box("#c89348", -3, -47, 6, 3, 1);
  g.restore();
  poly(
    j[2],
    [-15, -62],
    [-7, -70],
    [8, -71],
    [16, -66],
    [12, -58],
    [-2, -54],
    [-13, -57],
  );
  poly(j[1], [-15, -62], [-7, -70], [10, -70], [14, -66], [-6, -60]);
  line(j[0], 1.5, [-14, -63], [-6, -68], [4, -70]);
  g.restore();
}
let seed = 5431;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function makeLeaf() {
  const leaf = createCanvas(1100, 700);
  g = leaf.getContext("2d");
  g.translate(550, 350);
  // Broad, serrated leaf with two differently lit halves.
  const mid = (x) => 18 - 55 * (x / 460) ** 2 - 19 * sin(x / 164);
  const breadth = (x) =>
    290 * pow(Math.max(0, 1 - (x / 460) ** 2), 0.91) * (1 + x * 0.00048);

  line("#82441f", 12, [376, mid(376)], [474, -22], [531, -52]);
  line("#e2a337", 5, [375, mid(375) - 3], [472, -26], [531, -56]);
  for (const side of [-1, 1]) {
    g.save();
    g.beginPath();
    for (let i = 0; i <= 160; i++) {
      const x = -460 + (920 * i) / 160;
      g.lineTo(x, mid(x) - side * 2);
    }
    for (let i = 80; i >= 0; i--) {
      const x = -460 + (920 * i) / 80;
      g.lineTo(
        x,
        mid(x) + side * breadth(x) * (1 - (i % 2) * 0.035 + rand() * 0.023),
      );
    }
    g.closePath();
    g.clip();
    const grad = g.createLinearGradient(-350, -190, 345, 200);
    (side < 0
      ? ["#ffdd52", "#dfad20", "#a9a31a", "#65872e"]
      : ["#efb52c", "#aab022", "#759620", "#326336"]
    ).forEach((col, i) => grad.addColorStop(i / 3, col));
    g.fillStyle = grad;
    g.fillRect(-520, -350, 1040, 700);
    for (let x = -420; x < 520; x += 92) {
      const width = breadth(x * 0.84);
      const pt = (u, v) => [
        x - u * 184 + v - 50 * sin(u * 2.7),
        mid(x) + side * u * (width + 90),
      ];
      for (let j = 0; j < 900; j++) {
        const u = rand(),
          v = rand() * 94;
        const [a, b] = pt(u, v);
        oval(
          j % 2 ? "#fff3a50b" : "#123a230a",
          a,
          b,
          rand() * 21,
          rand() * 7,
          -side * 0.6,
        );
      }
      for (let i = 0; i < 22; i++) {
        const u = i / 22;
        line("#fff6a552", 1, ...[pt(u, 0), pt(u + 0.09, 19), pt(u + 0.17, 54)]);
        line("#8a6e1e66", 2, pt(u, 2), pt(u + 0.048, 2));
        line("#ffed8680", 5 * (1 - u) + 1, pt(u, 0), pt(u + 0.048, 0));
      }
    }
    for (let i = 0; i < 14000; i++) {
      const x = rand() * 920 - 460;
      oval(
        i % 3 ? "#fff79a23" : "#5f46182b",
        x,
        mid(x) + side * rand() * breadth(x),
        rand() * 3,
        rand() * 1.4,
      );
    }
    g.restore();
  }
  for (let i = 0; i < 100; i++) {
    const x = -460 + i * 9.2;
    line("#ffd654", 2 + i * 0.11, [x, mid(x)], [x + 9.2, mid(x + 9.2)]);
  }
  g = ctx;
  return leaf;
}
const leaf = makeLeaf();
// Key poses in time, screen position, apparent size, yaw and foreshortening.
// The cut is inside the opaque part of the leaf, away from the file boundary.
const poses = [
  [5.1, 1740, 166, 0.07, -0.83, 0.7],
  [5.55, 1570, 285, 0.105, -0.2, 0.93],
  [5.98, 1420, 364, 0.163, 0.7, 0.19],
  [6.34, 1380, 455, 0.187, 1.1, 0.84],
  [6.72, 1485, 498, 0.222, 1.87, 0.33],
  [6.97, 1490, 535, 0.32, 2.75, 0.78],
  [7.15, 1425, 593, 0.59, 3.23, 0.88],
  [cut, 1320, 654, 0.75, 3.37, 1],
  [7.37, 1110, 774, 0.87, 3.14, 0.84],
  [7.61, 589, 1130, 1.04, 2.53, 0.3],
  [7.99, -205, 1640, 1.12, 1.8, 0.75],
];
function breeze(t) {
  const i = poses.findIndex((p) => p[0] > t) - 1;
  if (i < 0) return;
  const a = poses[i],
    b = poses[i + 1],
    prev = poses[i - 1] || a,
    next = poses[i + 2] || b;
  const d = b[0] - a[0],
    u = (t - a[0]) / d;
  const [, x, y, size, angle, tilt] = a.map((v, j) => {
    const m = (d * (b[j] - prev[j])) / (b[0] - prev[0]),
      n = (d * (next[j] - v)) / (next[0] - a[0]);
    return (
      v + (b[j] - v) * u * u * (3 - 2 * u) + u * (1 - u) * (m * (1 - u) - n * u)
    );
  });
  g.save();
  g.translate(x, y);
  g.rotate(angle - PI);
  g.scale(size, size * tilt);
  if (size > 0.45) g.filter = "blur(" + ((size - 0.45) * 9).toFixed(1) + "px)";
  g.drawImage(leaf, -550, -350);
  g.restore();
}
const motes = Array.from({ length: 65 }, () => [
  800 + rand() * 875,
  580 + rand() * 390,
  rand(),
  rand(),
]);
function frame(bg, n) {
  const t = n / FPS;
  g.drawImage(bg, 0, 0);
  const time = (t + seconds - cut) % seconds;
  walker(time, 0);
  walker(time, 1);
  for (const [x, y, q, h] of motes) {
    const a = (t / seconds) * tau;
    g.globalAlpha = 0.52 * (0.5 + 0.5 * sin(a * 3 + q * tau));
    oval(
      "#fff7ae",
      x + 36 * sin(q * tau + a),
      y + 12 * cos(h * tau + 2 * a),
      0.9 + h * 1.9,
      0.7 + h,
      -0.65,
    );
  }
  g.globalAlpha = 1;
  breeze(t);
}
async function main() {
  checkGait();
  const bg = await loadImage(import.meta.dirname + "/trail.png");
  const ff = spawn(
    process.env.FFMPEG || "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      "-s",
      W + "x" + H,
      "-r",
      "" + FPS,
      "-i",
      "-",
      "-an",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "17",
      "-preset",
      "medium",
      "-g",
      "192",
      "-movflags",
      "+faststart",
      "public/alpine-loop.mp4",
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  for (let n = 0; n < FPS * seconds; n++) {
    frame(bg, n);
    if (!n)
      fs.writeFileSync(
        "public/alpine-loop.webp",
        canvas.toBuffer("image/webp", 92),
      );
    if (!ff.stdin.write(Buffer.from(canvas.data())))
      await once(ff.stdin, "drain");
  }
  ff.stdin.end();
  process.exitCode = (await once(ff, "close"))[0];
}
main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
