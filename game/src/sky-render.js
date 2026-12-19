// GARUDA POST sky renderer: one painted sunset style for every frame —
// indigo storm sky, copper sun, layered Nusantara islands, lit airships.
// Canvas 2D only, no image assets, no network.

export const W = 1280;
export const H = 720;

export function font(size, weight = 700) {
  return `${weight} ${size}px "Noto Sans", "DejaVu Sans", sans-serif`;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill = 'rgba(10,16,34,0.82)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,196,110,0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function islandLayer(ctx, baseY, amp, color, seed, volcanoAt = -1) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-20, H);
  ctx.lineTo(-20, baseY);
  const peaks = 9;
  for (let i = 0; i <= peaks; i++) {
    const x = (W / peaks) * i;
    const lift = Math.abs(Math.sin(seed + i * 1.7)) * amp
      + Math.abs(Math.cos(seed * 2 + i * 2.9)) * amp * 0.45;
    const isVolcano = i === volcanoAt;
    const y = baseY - (isVolcano ? amp * 2.15 : lift);
    ctx.quadraticCurveTo(x - W / peaks / 2, baseY - lift * 0.35, x, y);
    if (isVolcano) {
      ctx.lineTo(x + 26, y + 14);
      ctx.lineTo(x + 52, y + 4);
    }
  }
  ctx.lineTo(W + 20, baseY + 30);
  ctx.lineTo(W + 20, H);
  ctx.closePath();
  ctx.fill();
}

export function drawSky(ctx, t = 0, storm = 0.35) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0a1020');
  sky.addColorStop(0.3, '#0a1020');
  sky.addColorStop(0.38, '#4a9ec4');
  sky.addColorStop(0.44, '#8fc8bc');
  sky.addColorStop(0.5, '#f2c48d');
  sky.addColorStop(0.62, '#f79d65');
  sky.addColorStop(0.74, '#ffb35c');
  sky.addColorStop(0.82, '#ffd98c');
  sky.addColorStop(0.9, '#f2a65a');
  sky.addColorStop(1, '#2a8a9e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Copper sun with a hard glow, low over the strait.
  const sunX = 648, sunY = 316;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 330);
  glow.addColorStop(0, 'rgba(255,214,130,0.95)');
  glow.addColorStop(0.25, 'rgba(255,160,70,0.55)');
  glow.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 340, sunY - 340, 680, 680);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath(); ctx.arc(sunX, sunY, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(sunX, sunY, 48, 0, Math.PI * 2); ctx.fill();

  // Storm cloud bank, lit from beneath.
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const cx = ((i * 173 + t * 6) % (W + 260)) - 130;
    const cy = 38 + (i % 5) * 34 + Math.sin(i * 2.3) * 12;
    const r = 52 + (i % 4) * 26;
    const cloud = ctx.createRadialGradient(cx, cy + r * 0.4, 6, cx, cy, r);
    const cloudTints = ['255,166,92', '255,120,150', '140,200,220',
      '190,150,255', '255,200,110', '120,230,190'];
    cloud.addColorStop(0, `rgba(${cloudTints[i % cloudTints.length]},${0.10 + storm * 0.06})`);
    cloud.addColorStop(0.55, 'rgba(255,230,200,0.18)');
    cloud.addColorStop(1, 'rgba(255,240,220,0)');
    ctx.fillStyle = cloud;
    ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.7, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Storm-light ribbons: teal, violet and magenta bands under the cloud bank.
  ctx.save();
  const ribbons = ['rgba(32,200,190,0.16)', 'rgba(150,90,255,0.15)',
    'rgba(255,80,160,0.13)', 'rgba(80,160,255,0.14)', 'rgba(120,255,170,0.10)'];
  ribbons.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    const baseY = 150 + i * 44;
    ctx.moveTo(-20, baseY + Math.sin(t + i) * 8);
    for (let x = 0; x <= W; x += 80) {
      ctx.lineTo(x, baseY + Math.sin(x / 190 + i * 1.6 + t * 0.6) * 26);
    }
    ctx.lineTo(W + 20, baseY + 30);
    ctx.lineTo(-20, baseY + 30);
    ctx.closePath(); ctx.fill();
  });
  ctx.restore();

  // Sea with a sun road.
  const sea = ctx.createLinearGradient(0, 500, 0, H);
  sea.addColorStop(0, '#f2b880');
  sea.addColorStop(0.18, '#7ec8b8');
  sea.addColorStop(0.38, '#2aa8b8');
  sea.addColorStop(0.5, '#35b88a');
  sea.addColorStop(0.62, '#17788e');
  sea.addColorStop(0.84, '#17788e');
  sea.addColorStop(1, '#17788e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 505, W, H - 505);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const y = 512 + i * 4.6;
    const wob = Math.sin(i * 3.1 + t * 1.4) * (8 + i * 0.7);
    const len = 26 + i * 3.4;
    ctx.strokeStyle = `rgba(255,${170 + (i % 5) * 12},90,${0.34 - i * 0.005})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sunX - len / 2 + wob, y);
    ctx.lineTo(sunX + len / 2 + wob, y);
    ctx.stroke();
  }
  ctx.restore();

  islandLayer(ctx, 512, 46, 'rgba(120,170,110,0.9)', 1.3, 2);
  islandLayer(ctx, 548, 38, 'rgba(46,140,96,0.95)', 4.1, -1);
  islandLayer(ctx, 604, 30, '#1e6e4a', 7.7, -1);

  // Foreground karst stacks + a perspective sea channel converging on
  // the sun: three depth planes (sky, islands, karst) like a chase view.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,220,150,0.35)';
  ctx.lineWidth = 2;
  for (const fx of [180, 420, 860, 1120]) {
    ctx.beginPath(); ctx.moveTo(648, 512); ctx.lineTo(fx, 720); ctx.stroke();
  }
  const karst = (kx, kh, kw, tone) => {
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.moveTo(kx - kw, 720);
    ctx.quadraticCurveTo(kx - kw * 0.72, 720 - kh * 0.72, kx - kw * 0.3, 720 - kh);
    ctx.quadraticCurveTo(kx + kw * 0.34, 720 - kh * 1.04, kx + kw * 0.58, 720 - kh * 0.6);
    ctx.quadraticCurveTo(kx + kw * 0.86, 720 - kh * 0.3, kx + kw, 720);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,190,110,0.28)';
    ctx.beginPath();
    ctx.moveTo(kx - kw * 0.3, 720 - kh);
    ctx.quadraticCurveTo(kx + kw * 0.1, 720 - kh * 0.82, kx + kw * 0.2, 720 - kh * 0.4);
    ctx.lineTo(kx - kw * 0.08, 720 - kh * 0.38);
    ctx.closePath(); ctx.fill();
  };
  karst(64, 210, 92, 'rgba(16,58,52,0.92)');
  karst(1218, 238, 104, 'rgba(13,50,48,0.94)');
  karst(330, 118, 58, 'rgba(22,84,66,0.75)');
  karst(968, 104, 52, 'rgba(22,84,66,0.7)');
  ctx.restore();

  // Lighthouse on the near island, beam sweeping.
  ctx.save();
  ctx.translate(1128, 566);
  ctx.fillStyle = '#0d1a2b';
  ctx.fillRect(-7, -64, 14, 64);
  ctx.fillStyle = '#f4e3bb';
  ctx.fillRect(-7, -52, 14, 9);
  ctx.fillRect(-7, -32, 14, 9);
  const beam = ctx.createLinearGradient(0, -66, -260, -110);
  beam.addColorStop(0, 'rgba(255,236,170,0.65)');
  beam.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -66); ctx.lineTo(-270, -128); ctx.lineTo(-270, -58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(0, -66, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  drawArchipelagoLife(ctx, t);

  // Rain streaks on the storm side.
  if (storm > 0.4) {
    ctx.save();
    ctx.strokeStyle = 'rgba(190,214,240,0.28)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 90; i++) {
      const x = (i * 137 + t * 260) % W;
      const y = (i * 89 + t * 420) % 560;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22); ctx.stroke();
    }
    ctx.restore();
  }
}

// Living archipelago detail: harbour town lights in many colours, fishing
// boats with dyed sails, bird flocks and drifting festival sparks. This is
// the colour variety a flat sunset gradient cannot give the cover.
export function drawArchipelagoLife(ctx, t = 0) {
  const lampColors = ['#ffd166', '#ff8fa3', '#7ad0ff', '#8fe3a8', '#ffb26b',
    '#e0aaff', '#fff3cf', '#ff6b6b', '#4ecdc4', '#f9c74f'];
  ctx.save();
  // Town lights clustered on the island ridges.
  const towns = [[150, 556], [330, 574], [560, 560], [760, 580], [980, 566], [1160, 590]];
  towns.forEach(([tx, ty], town) => {
    for (let i = 0; i < 26; i++) {
      const lx = tx + ((i * 37 + town * 53) % 120) - 60;
      const ly = ty + ((i * 23 + town * 31) % 30) - 12;
      ctx.fillStyle = lampColors[(i + town * 3) % lampColors.length];
      ctx.globalAlpha = 0.55 + ((i * 7) % 5) * 0.11;
      ctx.beginPath(); ctx.arc(lx, ly, 2.1 + (i % 3) * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  });
  ctx.globalAlpha = 1;
  // Fishing boats with dyed sails on the strait.
  const boats = [[210, 632, '#e4572e'], [470, 656, '#2a9d8f'], [720, 640, '#e9c46a'],
    [940, 664, '#9b5de5'], [1150, 638, '#ef476f']];
  boats.forEach(([bx, by, sail], i) => {
    const bobY = by + Math.sin(t * 1.6 + i * 1.9) * 3;
    ctx.fillStyle = '#241610';
    ctx.beginPath();
    ctx.moveTo(bx - 26, bobY); ctx.lineTo(bx + 26, bobY);
    ctx.lineTo(bx + 16, bobY + 11); ctx.lineTo(bx - 16, bobY + 11);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = sail;
    ctx.beginPath();
    ctx.moveTo(bx, bobY - 40); ctx.lineTo(bx, bobY - 2); ctx.lineTo(bx + 24, bobY - 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,243,207,0.92)';
    ctx.beginPath();
    ctx.moveTo(bx - 3, bobY - 34); ctx.lineTo(bx - 3, bobY - 2); ctx.lineTo(bx - 20, bobY - 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = lampColors[i % lampColors.length];
    ctx.beginPath(); ctx.arc(bx, bobY - 44, 3.4, 0, Math.PI * 2); ctx.fill();
  });
  // Bird flocks crossing the sunset.
  ctx.strokeStyle = 'rgba(24,16,34,0.85)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 15; i++) {
    const bx = ((i * 149 + t * 26) % (W + 160)) - 80;
    const by = 120 + (i % 5) * 34 + Math.sin(t * 2 + i) * 6;
    const flap = Math.sin(t * 7 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap);
    ctx.quadraticCurveTo(bx, by - 5, bx + 1, by);
    ctx.quadraticCurveTo(bx + 3, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
  // Festival sparks drifting up from the harbours.
  for (let i = 0; i < 70; i++) {
    const sx = (i * 173 + Math.sin(i * 2.7 + t) * 22 + W) % W;
    const sy = 640 - ((i * 61 + t * (14 + (i % 5) * 5)) % 430);
    ctx.fillStyle = lampColors[i % lampColors.length];
    ctx.globalAlpha = 0.35 + (i % 4) * 0.16;
    ctx.beginPath(); ctx.arc(sx, sy, 1.7 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawTargetRing(ctx, x, y, r, t = 0, label = '') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 0.8) * 0.05);
  const pulse = 1 + Math.sin(t * 3) * 0.045;
  ctx.scale(pulse, pulse);
  // Dark backing ring first: keeps the gold ring readable against the
  // bright dawn sky (V4 dawn palette washed the pale gold out).
  ctx.strokeStyle = 'rgba(46,22,8,0.92)';
  ctx.lineWidth = 19;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowColor = 'rgba(255,150,30,0.95)';
  ctx.shadowBlur = 26;
  ctx.strokeStyle = '#ff9f1c';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#fff3cf';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(0, 0, r - 9, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.5;
    ctx.fillStyle = '#ff9f1c';
    ctx.strokeStyle = 'rgba(46,22,8,0.92)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 6.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  if (label) {
    ctx.save();
    ctx.font = font(19, 800);
    ctx.textAlign = 'center';
    const lw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(8,13,28,0.9)';
    // Pill sits 136px left of ring centre so its right edge clears the
    // pirate ship's PEMBURU GARUDA label (was covering the P).
    roundRect(ctx, x - 70 - lw / 2 - 12, y + r + 12, lw + 24, 32, 9); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, x - 70, y + r + 35);
    ctx.restore();
  }
}

export function drawRunwayIsland(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#14263c';
  ctx.beginPath();
  ctx.moveTo(-190, 46);
  ctx.quadraticCurveTo(-120, -6, -40, -2);
  ctx.lineTo(150, -2);
  ctx.quadraticCurveTo(205, 8, 196, 46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-128, 12); ctx.lineTo(128, -14); ctx.lineTo(146, 2); ctx.lineTo(-96, 30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8c2321';
  ctx.lineWidth = 5;
  ctx.setLineDash([16, 13]);
  ctx.beginPath(); ctx.moveTo(-112, 21); ctx.lineTo(134, -6); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd166';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.arc(-118 + i * 42, 26 - i * 4.4, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// The courier airship: copper envelope, teak gondola, parcel net, lit cabin.
export function drawAirship(ctx, x, y, scale, opts = {}) {
  const {
    roll = 0, hull = '#c96f35', hullDark = '#8a3f22', stripe = '#f2c14e',
    label = 'GARUDA POST', pirate = false, t = 0, damage = 0, flip = false,
  } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(roll);
  ctx.scale(scale * (flip ? -1 : 1), scale);
  // Soft shadow far below + rim light: the ship floats in depth, not flat.
  ctx.fillStyle = 'rgba(8,30,40,0.30)';
  ctx.beginPath(); ctx.ellipse(24, 330, 250, 30, 0, 0, Math.PI * 2); ctx.fill();

  // Tail fins.
  ctx.fillStyle = hullDark;
  ctx.beginPath();
  ctx.moveTo(-196, -6); ctx.lineTo(-268, -96); ctx.lineTo(-226, -8);
  ctx.lineTo(-272, 62); ctx.lineTo(-198, 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = stripe;
  ctx.beginPath();
  ctx.moveTo(-252, -78); ctx.lineTo(-232, -14); ctx.lineTo(-246, -10);
  ctx.lineTo(-262, -62); ctx.closePath(); ctx.fill();

  // Envelope with sunset shading.
  const env = ctx.createLinearGradient(0, -118, 0, 92);
  env.addColorStop(0, '#ffe0ae');
  env.addColorStop(0.28, hull);
  env.addColorStop(0.72, hullDark);
  env.addColorStop(1, '#4a2418');
  ctx.fillStyle = env;
  ctx.beginPath();
  ctx.moveTo(-228, 0);
  ctx.bezierCurveTo(-210, -96, -70, -124, 66, -112);
  ctx.bezierCurveTo(196, -100, 268, -46, 272, 2);
  ctx.bezierCurveTo(268, 52, 190, 96, 62, 104);
  ctx.bezierCurveTo(-76, 112, -212, 82, -228, 0);
  ctx.closePath(); ctx.fill();

  // Envelope ribs and lit stripe.
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(60,26,14,0.35)';
  ctx.lineWidth = 3;
  for (let i = -4; i <= 5; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 52, 0, 30, 118, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Patched envelope panels: alternating copper, brass and canvas tones.
  const patchTones = pirate
    ? ['rgba(20,16,28,0.5)', 'rgba(140,24,36,0.38)', 'rgba(16,90,96,0.3)',
      'rgba(96,32,120,0.32)', 'rgba(28,70,140,0.3)', 'rgba(150,90,20,0.3)']
    : ['rgba(255,170,80,0.34)', 'rgba(160,60,90,0.3)',
      'rgba(240,220,140,0.3)', 'rgba(60,160,140,0.28)', 'rgba(70,110,200,0.26)',
      'rgba(200,90,40,0.3)'];
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = patchTones[i % patchTones.length];
    ctx.fillRect(-228 + i * 52, -124, 52, 248);
  }
  ctx.fillStyle = stripe;
  ctx.fillRect(-240, 30, 530, 17);
  ctx.fillStyle = 'rgba(255,240,200,0.5)';
  ctx.fillRect(-240, -96, 530, 26);
  if (damage > 0) {
    ctx.fillStyle = 'rgba(20,12,10,0.55)';
    ctx.beginPath(); ctx.ellipse(-70, 52, 46, 20, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(120, -34, 34, 15, -0.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Garuda wing emblem (or pirate ledger mark).
  ctx.save();
  ctx.translate(58, -34);
  ctx.fillStyle = pirate ? '#f2e3c2' : '#fff3cf';
  if (pirate) {
    ctx.font = font(64, 900);
    ctx.textAlign = 'center';
    if (flip) { ctx.save(); ctx.scale(-1, 1); ctx.fillText('§', 0, 24); ctx.restore(); }
    else ctx.fillText('§', 0, 24);
  } else {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(26 + i * 17, -6 + i * 9, 30 - i * 4, 8.5, -0.5 + i * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.beginPath(); ctx.ellipse(0, 6, 13, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -22, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, -24); ctx.lineTo(24, -18); ctx.lineTo(8, -13);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = pirate ? '#f7e8c8' : '#fff8e6';
  ctx.font = font(pirate ? 30 : 37, 900);
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(40,16,6,0.65)';
  ctx.shadowBlur = 4;
  if (flip) { ctx.save(); ctx.scale(-1, 1); ctx.fillText(label, -42, 74); ctx.restore(); }
  else ctx.fillText(label, 42, 74);
  ctx.shadowBlur = 0;

  // Rigging to the gondola.
  ctx.strokeStyle = 'rgba(30,18,12,0.85)';
  ctx.lineWidth = 3;
  for (const [ex, gx] of [[-150, -108], [-40, -52], [80, 42], [180, 118]]) {
    ctx.beginPath(); ctx.moveTo(ex, 82); ctx.lineTo(gx, 148); ctx.stroke();
  }

  // Gondola: teak hull, brass trim, lit windows.
  const gon = ctx.createLinearGradient(0, 140, 0, 216);
  gon.addColorStop(0, '#8a5a30');
  gon.addColorStop(0.5, '#5d3a1e');
  gon.addColorStop(1, '#33200f');
  ctx.fillStyle = gon;
  ctx.beginPath();
  ctx.moveTo(-150, 150);
  ctx.lineTo(150, 150);
  ctx.quadraticCurveTo(168, 196, 96, 212);
  ctx.lineTo(-92, 212);
  ctx.quadraticCurveTo(-162, 196, -150, 150);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-150, 148, 302, 7);
  for (let i = 0; i < 7; i++) {
    const wx = -118 + i * 38;
    const lit = ctx.createRadialGradient(wx, 178, 2, wx, 178, 17);
    lit.addColorStop(0, '#fff6cf');
    lit.addColorStop(1, 'rgba(255,176,66,0.15)');
    ctx.fillStyle = lit;
    roundRect(ctx, wx - 13, 164, 26, 28, 7);
    ctx.fill();
    ctx.strokeStyle = '#2c1a0c';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  // Parcel net under the gondola.
  ctx.strokeStyle = 'rgba(24,16,10,0.9)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(-86 + i * 34, 210);
    ctx.quadraticCurveTo(-70 + i * 30, 252, -44 + i * 22, 258);
    ctx.stroke();
  }
  const parcelColors = ['#e4572e', '#2a9d8f', '#e9c46a', '#9b5de5', '#ef476f', '#118ab2'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = parcelColors[i];
    roundRect(ctx, -78 + i * 29, 224 + (i % 2) * 9, 27, 24, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,36,16,0.8)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-78 + i * 29 + 13, 224 + (i % 2) * 9);
    ctx.lineTo(-78 + i * 29 + 13, 248 + (i % 2) * 9);
    ctx.stroke();
  }

  // Festival bunting and paper lanterns: a mail ship dressed for harbour.
  const flagColors = ['#e4572e', '#f2c14e', '#2a9d8f', '#ef476f', '#7ad0ff',
    '#8fe3a8', '#e0aaff', '#ffb26b'];
  ctx.save();
  ctx.strokeStyle = 'rgba(30,18,12,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-196, 66);
  ctx.quadraticCurveTo(20, 128, 238, 44);
  ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const f = i / 15;
    const fx = -196 + f * 434;
    const fy = 66 + Math.sin(f * Math.PI) * 40 - f * 22;
    ctx.fillStyle = flagColors[i % flagColors.length];
    ctx.beginPath();
    ctx.moveTo(fx, fy); ctx.lineTo(fx + 22, fy + 2); ctx.lineTo(fx + 11, fy + 27);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 9; i++) {
    const lx = -132 + i * 33;
    const ly = 222 + Math.sin(t * 2.2 + i * 1.3) * 3;
    const glowLamp = ctx.createRadialGradient(lx, ly, 1, lx, ly, 15);
    glowLamp.addColorStop(0, '#fff6cf');
    glowLamp.addColorStop(0.45, flagColors[(i * 3) % flagColors.length]);
    glowLamp.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = glowLamp;
    ctx.beginPath(); ctx.ellipse(lx, ly, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Side engines with spinning props.
  for (const ex of [-128, 132]) {
    ctx.fillStyle = '#3d2a18';
    roundRect(ctx, ex - 17, 128, 34, 58, 12);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(ex - 17, 148, 34, 6);
    ctx.save();
    ctx.translate(ex + (ex < 0 ? -22 : 22), 157);
    ctx.rotate(t * 22 + ex);
    ctx.fillStyle = 'rgba(240,220,180,0.85)';
    for (let i = 0; i < 3; i++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath(); ctx.ellipse(0, -30, 7, 31, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(ex, 132, 5, 0, Math.PI * 2); ctx.fill();
  }

  // Pirate dressing: black ledger flag, red war lanterns, grapple chains.
  if (pirate) {
    ctx.save();
    ctx.strokeStyle = '#1a1210';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(30, -108); ctx.lineTo(30, -196); ctx.stroke();
    const wave = Math.sin(t * 5) * 7;
    ctx.fillStyle = '#14101e';
    ctx.beginPath();
    ctx.moveTo(30, -196);
    ctx.quadraticCurveTo(92, -208 + wave, 150, -188 + wave);
    ctx.quadraticCurveTo(94, -172 + wave, 30, -158);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c22e3a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#f2e3c2';
    ctx.font = font(40, 900);
    ctx.textAlign = 'center';
    if (flip) { ctx.save(); ctx.scale(-1, 1); ctx.fillText('§', -88, -168 + wave * 0.5); ctx.restore(); }
    else ctx.fillText('§', 88, -168 + wave * 0.5);
    const warLanterns = ['#ff2e4d', '#ff7a1a', '#ffd166', '#ff2e9a', '#c22e3a'];
    for (let i = 0; i < 7; i++) {
      const lx = -150 + i * 50;
      const ly = 118 + Math.sin(t * 2.6 + i * 1.4) * 4;
      const gl = ctx.createRadialGradient(lx, ly, 1, lx, ly, 24);
      gl.addColorStop(0, '#fff6cf');
      gl.addColorStop(0.4, warLanterns[i % warLanterns.length]);
      gl.addColorStop(1, 'rgba(255,46,77,0)');
      ctx.fillStyle = gl;
      ctx.beginPath(); ctx.ellipse(lx, ly, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(16,12,18,0.95)';
    ctx.lineWidth = 3.4;
    for (const gx of [-60, 70]) {
      ctx.beginPath();
      ctx.moveTo(gx, 206);
      ctx.quadraticCurveTo(gx + 16, 252, gx + 4, 288);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(gx + 4, 296, 13, Math.PI * 0.15, Math.PI * 1.25);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Nose lamp beam.
  const beam = ctx.createLinearGradient(272, 10, 470, 66);
  beam.addColorStop(0, 'rgba(255,240,190,0.5)');
  beam.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(268, -2); ctx.lineTo(478, 34); ctx.lineTo(478, 104); ctx.lineTo(264, 30);
  ctx.closePath(); ctx.fill();

  ctx.restore();
}

// Captain portrait: painted bust, hat, coat, ledger — radio panel face.
export function drawCaptainPortrait(ctx, x, y, size, captain) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 120;
  ctx.scale(s, s);
  roundRect(ctx, -60, -60, 120, 120, 14);
  const bg = ctx.createLinearGradient(0, -60, 0, 60);
  bg.addColorStop(0, '#4a2c4e');
  bg.addColorStop(1, '#1c1430');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.clip();
  // Coat and shoulders.
  ctx.fillStyle = captain.coat;
  ctx.beginPath();
  ctx.moveTo(-58, 62);
  ctx.quadraticCurveTo(-52, 14, -20, 8);
  ctx.lineTo(20, 8);
  ctx.quadraticCurveTo(52, 14, 58, 62);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.beginPath();
  ctx.moveTo(-13, 10); ctx.lineTo(13, 10); ctx.lineTo(0, 44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a441';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(-22, 26 + i * 15, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(22, 26 + i * 15, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  // Neck and face.
  ctx.fillStyle = captain.skin;
  ctx.fillRect(-9, -8, 18, 22);
  ctx.beginPath(); ctx.ellipse(0, -26, 24, 29, 0, 0, Math.PI * 2); ctx.fill();
  // Hair sweep.
  ctx.fillStyle = captain.hair;
  ctx.beginPath();
  ctx.ellipse(-4, -44, 26, 17, -0.24, Math.PI, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath(); ctx.ellipse(-25, -22, 8, 24, 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(24, -24, 7, 20, -0.14, 0, Math.PI * 2); ctx.fill();
  // Eyes, brows, grin.
  ctx.strokeStyle = '#241016';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-15, -34); ctx.lineTo(-4, -36); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -36); ctx.lineTo(16, -33); ctx.stroke();
  ctx.fillStyle = '#1c1014';
  ctx.beginPath(); ctx.arc(-9, -27, 2.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, -27, 2.7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a3b2a';
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.arc(1, -12, 10, 0.25, Math.PI - 0.55); ctx.stroke();
  // Captain hat with brass badge.
  ctx.fillStyle = captain.hat;
  ctx.beginPath(); ctx.ellipse(0, -50, 37, 11, -0.05, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-27, -50);
  ctx.quadraticCurveTo(-24, -78, 0, -79);
  ctx.quadraticCurveTo(26, -78, 28, -50);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(0, -62, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = captain.hat;
  ctx.font = font(11, 900);
  ctx.textAlign = 'center';
  ctx.fillText('§', 0, -58);
  // Earring and scar of office.
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(25, -14, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  roundRect(ctx, -60, -60, 120, 120, 14);
  ctx.strokeStyle = 'rgba(255,196,110,0.8)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
}

// Chase view of the courier: camera behind-above, tail fins nearest the
// viewer, envelope foreshortened toward the sun, gondola + parcel net
// below, side engines with prop discs facing the camera. Original
// GARUDA POST subject in the champion class's camera language.
export function drawChaseAirship(ctx, x, y, scale = 1, opts = {}) {
  const { t = 0, roll = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(roll);
  ctx.scale(scale, scale);
  // Sea shadow below, offset toward the sun road.
  ctx.fillStyle = 'rgba(8,30,40,0.32)';
  ctx.beginPath(); ctx.ellipse(40, 330, 300, 34, -0.06, 0, Math.PI * 2); ctx.fill();

  // Tail fins nearest camera: big cross at the tail (left), brass tips.
  ctx.fillStyle = '#7a3418';
  ctx.beginPath(); // upper fin
  ctx.moveTo(-252, -30); ctx.lineTo(-338, -178); ctx.lineTo(-272, -188);
  ctx.lineTo(-196, -62); ctx.closePath(); ctx.fill();
  ctx.beginPath(); // lower fin
  ctx.moveTo(-248, 44); ctx.lineTo(-322, 168); ctx.lineTo(-252, 168);
  ctx.lineTo(-188, 62); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(-338, -178); ctx.lineTo(-272, -188); ctx.lineTo(-262, -156);
  ctx.lineTo(-318, -148); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-322, 168); ctx.lineTo(-252, 168); ctx.lineTo(-244, 138);
  ctx.lineTo(-302, 140); ctx.closePath(); ctx.fill();
  // Horizontal stabilisers sweeping toward camera.
  ctx.fillStyle = '#8a3f22';
  ctx.beginPath();
  ctx.moveTo(-236, 6); ctx.lineTo(-392, 78); ctx.lineTo(-368, 108);
  ctx.lineTo(-210, 44); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-228, -14); ctx.lineTo(-366, -84); ctx.lineTo(-338, -104);
  ctx.lineTo(-198, -40); ctx.closePath(); ctx.fill();

  // Envelope: wide at tail, tapering to the nose toward the sun (right).
  const envPath = () => {
    ctx.beginPath();
    ctx.moveTo(-292, 8);
    ctx.bezierCurveTo(-286, -118, -120, -172, 60, -158);
    ctx.bezierCurveTo(220, -146, 338, -72, 356, -6);
    ctx.bezierCurveTo(340, 58, 214, 118, 52, 128);
    ctx.bezierCurveTo(-128, 138, -284, 112, -292, 8);
    ctx.closePath();
  };
  const env = ctx.createLinearGradient(0, -170, 0, 140);
  env.addColorStop(0, '#ffe3b0');
  env.addColorStop(0.3, '#d97e3f');
  env.addColorStop(0.68, '#a34a24');
  env.addColorStop(1, '#55260f');
  envPath(); ctx.fillStyle = env; ctx.fill();
  ctx.save();
  envPath(); ctx.clip();
  // Foreshortened ribs: tall near tail, compressed toward nose.
  ctx.strokeStyle = 'rgba(60,26,14,0.4)';
  ctx.lineWidth = 3.4;
  const ribs = [[-238, 128], [-168, 148], [-92, 158], [-8, 156], [78, 146],
    [156, 128], [224, 102], [280, 72], [322, 40]];
  for (const [rx, rh] of ribs) {
    ctx.beginPath(); ctx.ellipse(rx, -8, 26, rh, 0.1, 0, Math.PI * 2); ctx.stroke();
  }
  const patchTones = ['rgba(255,170,80,0.32)', 'rgba(160,60,90,0.3)',
    'rgba(240,220,140,0.3)', 'rgba(60,160,140,0.28)', 'rgba(70,110,200,0.26)',
    'rgba(200,90,40,0.3)'];
  ribs.forEach(([rx], i) => {
    ctx.fillStyle = patchTones[i % patchTones.length];
    ctx.fillRect(rx - 34, -180, 68, 340);
  });
  // Lit belly stripe following the taper.
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(-292, 44); ctx.quadraticCurveTo(40, 92, 352, 22);
  ctx.lineTo(350, 44); ctx.quadraticCurveTo(40, 116, -290, 68);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,244,205,0.55)';
  ctx.beginPath();
  ctx.moveTo(-280, -96); ctx.quadraticCurveTo(60, -150, 330, -52);
  ctx.quadraticCurveTo(60, -118, -272, -66); ctx.closePath(); ctx.fill();
  // Sun rim on the nose.
  const rim = ctx.createRadialGradient(340, -10, 8, 340, -10, 190);
  rim.addColorStop(0, 'rgba(255,230,160,0.75)');
  rim.addColorStop(1, 'rgba(255,200,100,0)');
  ctx.fillStyle = rim; ctx.fillRect(120, -190, 260, 360);
  ctx.restore();
  envPath();
  ctx.strokeStyle = 'rgba(52,22,10,0.55)'; ctx.lineWidth = 3; ctx.stroke();

  // Garuda emblem + name across the envelope, readable at thumbnail.
  ctx.save();
  ctx.translate(6, -58); ctx.rotate(-0.03);
  ctx.fillStyle = '#fff3cf';
  for (const side of [-1, 1]) {
    ctx.save(); ctx.scale(side, 1);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(34 + i * 22, -8 + i * 11, 38 - i * 5, 10.5, -0.5 + i * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.beginPath(); ctx.ellipse(0, 8, 16, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -27, 12.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, -29); ctx.lineTo(30, -22); ctx.lineTo(10, -16);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.rotate(-0.025);
  ctx.font = font(47, 900);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff8e6';
  ctx.shadowColor = 'rgba(40,16,6,0.7)'; ctx.shadowBlur = 5;
  ctx.fillText('GARUDA POST', 18, 42);
  ctx.restore();

  // Rigging down to the gondola.
  ctx.strokeStyle = 'rgba(30,18,12,0.9)'; ctx.lineWidth = 3.4;
  for (const [ex, gx] of [[-190, -128], [-60, -62], [90, 58], [210, 140]]) {
    ctx.beginPath(); ctx.moveTo(ex, 104); ctx.lineTo(gx, 172); ctx.stroke();
  }
  // Gondola in perspective: wide near end, lit windows receding.
  const gon = ctx.createLinearGradient(0, 168, 0, 258);
  gon.addColorStop(0, '#96632f'); gon.addColorStop(0.5, '#633d1d');
  gon.addColorStop(1, '#38220f');
  ctx.fillStyle = gon;
  ctx.beginPath();
  ctx.moveTo(-168, 176); ctx.lineTo(196, 164);
  ctx.quadraticCurveTo(224, 216, 128, 244);
  ctx.lineTo(-108, 252);
  ctx.quadraticCurveTo(-184, 232, -168, 176);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a441'; ctx.fillRect(-168, 172, 366, 8);
  for (let i = 0; i < 7; i++) {
    const wx = -128 + i * 46;
    const wh = 34 - i * 1.6;
    const lit = ctx.createRadialGradient(wx, 208, 2, wx, 208, 20);
    lit.addColorStop(0, '#fff6cf'); lit.addColorStop(1, 'rgba(255,176,66,0.18)');
    ctx.fillStyle = lit;
    roundRect(ctx, wx - 15, 208 - wh / 2, 30, wh, 8); ctx.fill();
    ctx.strokeStyle = '#2c1a0c'; ctx.lineWidth = 2.6; ctx.stroke();
  }
  // Parcel net + coloured parcels under the gondola.
  ctx.strokeStyle = 'rgba(24,16,10,0.92)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(-104 + i * 42, 248);
    ctx.quadraticCurveTo(-86 + i * 38, 296, -52 + i * 28, 302);
    ctx.stroke();
  }
  const parcelColors = ['#e4572e', '#2a9d8f', '#e9c46a', '#9b5de5', '#ef476f', '#118ab2'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = parcelColors[i];
    roundRect(ctx, -96 + i * 36, 262 + (i % 2) * 10, 33, 29, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(60,36,16,0.85)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-96 + i * 36 + 16, 262 + (i % 2) * 10);
    ctx.lineTo(-96 + i * 36 + 16, 291 + (i % 2) * 10); ctx.stroke();
  }
  // Bunting sweeping from tail to nose + harbour lanterns.
  const flagColors = ['#e4572e', '#f2c14e', '#2a9d8f', '#ef476f', '#7ad0ff',
    '#8fe3a8', '#e0aaff', '#ffb26b'];
  ctx.strokeStyle = 'rgba(30,18,12,0.85)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-268, 62);
  ctx.quadraticCurveTo(30, 150, 330, 30); ctx.stroke();
  for (let i = 0; i < 17; i++) {
    const f = i / 16;
    const fx = -268 + f * 598;
    const fy = 62 + Math.sin(f * Math.PI) * 52 - f * 32;
    const fs = 26 - f * 9;
    ctx.fillStyle = flagColors[i % flagColors.length];
    ctx.beginPath();
    ctx.moveTo(fx, fy); ctx.lineTo(fx + fs, fy + 2); ctx.lineTo(fx + fs / 2, fy + fs + 6);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 9; i++) {
    const lx = -148 + i * 40;
    const ly = 262 + Math.sin(t * 2.2 + i * 1.3) * 3;
    const gl = ctx.createRadialGradient(lx, ly, 1, lx, ly, 17);
    gl.addColorStop(0, '#fff6cf');
    gl.addColorStop(0.45, flagColors[(i * 3) % flagColors.length]);
    gl.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.ellipse(lx, ly, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Side engines: nacelles with prop discs facing the camera.
  for (const [ex, ey, er] of [[-196, 168, 52], [212, 146, 42]]) {
    ctx.fillStyle = '#3d2a18';
    roundRect(ctx, ex - 24, ey - 42, 48, 84, 16); ctx.fill();
    ctx.fillStyle = '#d9a441'; ctx.fillRect(ex - 24, ey - 8, 48, 7);
    ctx.save();
    ctx.translate(ex, ey);
    ctx.fillStyle = 'rgba(245,225,185,0.16)';
    ctx.beginPath(); ctx.arc(0, 0, er, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,205,0.5)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, er, 0, Math.PI * 2); ctx.stroke();
    ctx.rotate(t * 20 + ex);
    ctx.fillStyle = 'rgba(240,220,180,0.92)';
    for (let i = 0; i < 3; i++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath(); ctx.ellipse(0, -er * 0.55, 8, er * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(ex, ey, 7, 0, Math.PI * 2); ctx.fill();
  }
  // Nose lamp beam toward the ring ahead.
  const beam = ctx.createLinearGradient(356, 0, 560, 90);
  beam.addColorStop(0, 'rgba(255,240,190,0.5)');
  beam.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(350, -14); ctx.lineTo(566, 52); ctx.lineTo(566, 132); ctx.lineTo(346, 26);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
