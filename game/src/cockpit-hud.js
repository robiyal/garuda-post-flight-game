// GARUDA POST cockpit HUD: lit analog gauges, big flight numbers,
// goals checklist, archipelago chart, per-part damage diagram and the
// manifest decision panel. Big numbers first — hierarchy beats clutter.
import { font, panel, roundRect, drawCaptainPortrait } from './sky-render.js';
import { GOALS } from './catalog-data.js';
import { HULL_PARTS, goalsMet, hullAverage, distanceNmLeft, manifestRiskPct } from './flight-model.js';

export function formatClock(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function bigNumber(ctx, x, y, label, value, unit, color = '#fff3cf') {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = font(15, 800);
  ctx.fillStyle = 'rgba(255,222,160,0.92)';
  ctx.fillText(label, x, y);
  ctx.font = font(52, 900);
  ctx.fillStyle = color;
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 8;
  const text = String(value);
  ctx.fillText(text, x, y + 52);
  const w = ctx.measureText(text).width;
  ctx.shadowBlur = 0;
  ctx.font = font(20, 800);
  ctx.fillStyle = 'rgba(255,222,160,0.95)';
  ctx.fillText(unit, x + w + 7, y + 52);
  ctx.restore();
}

export function drawGauge(ctx, x, y, r, label, value, min, max, unit, dangerLow = false, faceTop = '#2c3a5c', display = null) {
  const frac = Math.max(0, Math.min(1, (value - min) / (max - min)));
  ctx.save();
  ctx.translate(x, y);
  const face = ctx.createRadialGradient(0, -8, 6, 0, 0, r);
  face.addColorStop(0, faceTop);
  face.addColorStop(1, '#101a30');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.78 + (i / 10) * Math.PI * 1.44;
    const inner = i % 5 === 0 ? r - 13 : r - 9;
    ctx.strokeStyle = dangerLow && i <= 2 ? '#ff7a5c' : 'rgba(255,232,190,0.85)';
    ctx.lineWidth = i % 5 === 0 ? 2.6 : 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    ctx.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
    ctx.stroke();
  }
  ctx.font = font(10.5, 800);
  ctx.fillStyle = 'rgba(255,232,190,0.8)';
  ctx.textAlign = 'center';
  for (const [f, txt] of [[0, min], [0.5, Math.round((min + max) / 2)], [1, max]]) {
    const a = Math.PI * 0.78 + f * Math.PI * 1.44;
    ctx.fillText(String(txt), Math.cos(a) * (r - 21), Math.sin(a) * (r - 21) + 4);
  }
  const needle = Math.PI * 0.78 + frac * Math.PI * 1.44;
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3.6;
  ctx.shadowColor = 'rgba(255,190,80,0.8)';
  ctx.shadowBlur = 7;
  ctx.beginPath();
  ctx.moveTo(Math.cos(needle) * -8, Math.sin(needle) * -8);
  ctx.lineTo(Math.cos(needle) * (r - 12), Math.sin(needle) * (r - 12));
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'center';
  const valueText = display || `${Math.round(value)}${unit}`;
  ctx.font = font(valueText.length > 6 ? 15 : 19, 900);
  const vw = ctx.measureText(valueText).width;
  ctx.fillStyle = 'rgba(6,10,22,0.88)';
  roundRect(ctx, -vw / 2 - 6, r * 0.62 - 17, vw + 12, 24, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(valueText, 0, r * 0.62);
  ctx.font = font(12.5, 800);
  ctx.fillStyle = 'rgba(255,222,160,0.95)';
  ctx.fillText(label, 0, r + 17);
  ctx.restore();
}

export function drawGaugeStrip(ctx, campaign, flight) {
  // Full-width lit instrument panel: system indicators, six labelled
  // analog gauges with tick numbers, throttle quadrant, airframe state.
  panel(ctx, 14, 586, 1252, 102, 'rgba(8,13,28,0.92)');
  ctx.save();
  const lamp = (x, y, text, on, color = '#8fe3a8') => {
    ctx.fillStyle = on ? color : 'rgba(120,130,150,0.5)';
    ctx.beginPath(); ctx.arc(x, y - 5, 6, 0, Math.PI * 2); ctx.fill();
    ctx.font = font(14.5, 900);
    ctx.fillStyle = on ? '#fff3cf' : 'rgba(200,205,220,0.6)';
    ctx.fillText(text, x + 14, y);
  };
  ctx.font = font(13, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('PANEL LIGHTS ON', 30, 612);
  lamp(36, 640, flight.gear ? 'GEAR DOWN' : 'GEAR UP', flight.gear);
  lamp(36, 666, flight.flaps ? 'FLAPS 2' : 'FLAPS UP', flight.flaps, '#7ad0ff');
  lamp(150, 640, campaign.fuelKg < 25 ? 'LOW FUEL' : 'FUEL OK', campaign.fuelKg < 25, '#ff8a6b');
  lamp(150, 666, flight.brakes ? 'BRAKES' : 'ROLLING', flight.brakes, '#ffd166');
  ctx.restore();
  const gauges = [
    ['AIRSPEED', flight.speedKt, 0, 140, 'kt', false],
    ['ALTITUDE', flight.altitudeFt / 100, 0, 60, 'ft', false, `${Math.round(flight.altitudeFt)}ft`],
    ['FUEL', campaign.fuelKg, 0, 160, 'kg', true],
    ['HULL', hullAverage(campaign), 0, 100, '%', true],
    ['WIND', Math.abs(flight.windKt), 0, 60, 'kt', false],
    ['MANIFEST RISK', manifestRiskPct(flight), 0, 100, '%', false],
  ];
  const faceColors = ['#2c4a6b', '#3a5c4a', '#6b4a2c', '#5c2c3a', '#2c5c5e', '#4a2c6b'];
  gauges.forEach((g, i) => {
    drawGauge(ctx, 314 + i * 122, 630, 34, g[0], g[1], g[2], g[3], g[4], g[5], faceColors[i], g[6] || null);
  });
  // Throttle quadrant + airframe percents, right end of the panel.
  ctx.save();
  ctx.font = font(13, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('THROTTLE', 1052, 612);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 1074, 622, 16, 52, 7); ctx.fill();
  const th = Math.max(0, Math.min(1, flight.throttle));
  ctx.fillStyle = '#ff9f1c';
  roundRect(ctx, 1074, 622 + (1 - th) * 52, 16, th * 52, 7); ctx.fill();
  ctx.fillStyle = '#c22e3a';
  ctx.beginPath(); ctx.arc(1082, 622 + (1 - th) * 52, 11, 0, Math.PI * 2); ctx.fill();
  ctx.font = font(17, 900);
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(`${Math.round(th * 100)}%`, 1058, 682);
  ctx.font = font(13, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`AIRFRAME ${hullAverage(campaign)}%`, 1136, 612);
  ctx.font = font(13.5, 800);
  HULL_PARTS.forEach((part, i) => {
    const value = Math.round(campaign.hull[part]);
    const short = { envelope: 'env', 'port engine': 'port', 'starboard engine': 'stbd', rudder: 'rud', 'cargo net': 'net', gondola: 'gon' }[part];
    ctx.fillStyle = value > 60 ? 'rgba(240,230,210,0.95)' : value > 35 ? '#ffd166' : '#ff8a6b';
    ctx.fillText(`${short} ${value}%`, 1136 + (i % 2) * 62, 638 + Math.floor(i / 2) * 22);
  });
  ctx.restore();
}

export function drawGoalsChecklist(ctx, campaign, flight, x, y) {
  const met = goalsMet(campaign, flight);
  panel(ctx, x, y, 252, 196, 'rgba(10,38,44,0.86)');
  ctx.save();
  ctx.font = font(16, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`SORTIE ${flight.sortie.id} GOALS`, x + 16, y + 28);
  ctx.font = font(15.5, 700);
  GOALS.forEach((goal, i) => {
    const gy = y + 56 + i * 23;
    ctx.fillStyle = met[i] ? '#8fe3a8' : 'rgba(240,230,210,0.88)';
    ctx.fillText(met[i] ? '✓' : '○', x + 16, gy);
    ctx.fillStyle = met[i] ? '#eaffef' : 'rgba(240,230,210,0.88)';
    const delivered = flight.parcelsAboard.filter((p) => p.delivered).length;
    ctx.fillText(i === 0 ? `${goal} (${delivered}/8)` : goal, x + 40, gy);
  });
  ctx.restore();
}

export function drawChart(ctx, flight, x, y, w = 300, h = 168) {
  panel(ctx, x, y, w, h, 'rgba(16,34,64,0.86)');
  ctx.save();
  ctx.font = font(16, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('ARCHIPELAGO CHART', x + 14, y + 26);
  // Island blobs along the route.
  const islands = [[0.08, 0.66, 19], [0.3, 0.42, 25], [0.52, 0.62, 17],
    [0.7, 0.38, 22], [0.9, 0.55, 20]];
  const islandColors = ['rgba(90,220,160,0.85)', 'rgba(240,200,90,0.85)',
    'rgba(120,200,255,0.85)', 'rgba(255,140,180,0.85)', 'rgba(190,150,255,0.85)'];
  islands.forEach(([fx, fy, r], i) => {
    ctx.fillStyle = islandColors[i % islandColors.length];
    ctx.beginPath();
    ctx.ellipse(x + fx * w, y + 34 + fy * (h - 52), r, r * 0.55, 0.4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.strokeStyle = 'rgba(255,209,102,0.9)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(x + 22, y + h - 26);
  ctx.quadraticCurveTo(x + w * 0.5, y + 40, x + w - 24, y + h - 40);
  ctx.stroke();
  ctx.setLineDash([]);
  const px = x + 22 + flight.x * (w - 46);
  const py = y + h - 26 - Math.sin(flight.x * Math.PI) * (h - 78);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c96f35';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(px + 16, py); ctx.lineTo(px + 4, py - 6); ctx.lineTo(px + 4, py + 6);
  ctx.closePath(); ctx.fill();
  ctx.font = font(13, 900);
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(`HDG ${String(Math.round(flight.headingDeg)).padStart(3, '0')}°`, px - 24, py + 30);
  ctx.font = font(16, 900);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(flight.sortie.from, x + 14, y + h - 8);
  const toText = `${flight.sortie.to} · ${distanceNmLeft(flight)} NM`;
  ctx.textAlign = 'right';
  ctx.fillText(toText, x + w - 12, y + h - 8);
  ctx.restore();
}

export function drawDamageDiagram(ctx, campaign, x, y) {
  panel(ctx, x, y, 252, 178, 'rgba(20,52,72,0.88)');
  ctx.save();
  ctx.font = font(15, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('AIRFRAME', x + 16, y + 26);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8fe3a8';
  ctx.fillText(`hull ${hullAverage(campaign)}%`, x + 236, y + 26);
  ctx.textAlign = 'left';
  // Mini airship diagram: striped envelope, fins, gondola, engines, net.
  const cx = x + 126; const cy = y + 56;
  ctx.fillStyle = '#8a3f22';
  ctx.beginPath();
  ctx.moveTo(cx - 78, cy - 4); ctx.lineTo(cx - 104, cy - 30);
  ctx.lineTo(cx - 92, cy - 2); ctx.lineTo(cx - 104, cy + 22);
  ctx.lineTo(cx - 76, cy + 10); ctx.closePath(); ctx.fill();
  const env = ctx.createLinearGradient(0, cy - 30, 0, cy + 30);
  env.addColorStop(0, '#ffe0ae'); env.addColorStop(0.45, '#c96f35');
  env.addColorStop(1, '#6e3418');
  ctx.fillStyle = env;
  ctx.beginPath(); ctx.ellipse(cx, cy, 86, 29, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx, cy, 86, 29, 0, 0, Math.PI * 2); ctx.clip();
  const tones = ['rgba(160,60,90,0.35)', 'rgba(240,220,140,0.35)',
    'rgba(60,160,140,0.32)', 'rgba(70,110,200,0.3)', 'rgba(200,90,40,0.35)'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = tones[i % tones.length];
    ctx.fillRect(cx - 86 + i * 29, cy - 30, 29, 60);
  }
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(cx - 88, cy + 9, 176, 6);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,220,160,0.7)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(cx, cy, 86, 29, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff3cf';
  ctx.font = font(13, 900); ctx.textAlign = 'center';
  ctx.fillText('GARUDA POST', cx, cy + 4);
  ctx.textAlign = 'left';
  // Rigging, gondola with lit windows, twin engines, parcel net.
  ctx.strokeStyle = 'rgba(20,14,10,0.9)'; ctx.lineWidth = 1.8;
  for (const [ex, gx] of [[-52, -34], [-16, -14], [28, 16], [62, 38]]) {
    ctx.beginPath(); ctx.moveTo(cx + ex, cy + 24); ctx.lineTo(cx + gx, cy + 40); ctx.stroke();
  }
  ctx.fillStyle = '#5d3a1e';
  roundRect(ctx, cx - 46, cy + 40, 92, 17, 7); ctx.fill();
  ctx.fillStyle = '#d9a441'; ctx.fillRect(cx - 46, cy + 40, 92, 3);
  ctx.fillStyle = '#ffe9a8';
  for (let i = 0; i < 4; i++) ctx.fillRect(cx - 34 + i * 20, cy + 46, 11, 8);
  for (const sx of [-58, 48]) {
    ctx.fillStyle = '#2c3a5c';
    ctx.beginPath(); ctx.arc(cx + sx, cy + 48, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(cx + sx, cy + 48, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  const parcelColors = ['#e4572e', '#2a9d8f', '#e9c46a', '#9b5de5'];
  parcelColors.forEach((c, i) => {
    ctx.fillStyle = c;
    roundRect(ctx, cx - 30 + i * 16, cy + 59, 14, 10, 2); ctx.fill();
  });
  ctx.font = font(13.5, 700);
  HULL_PARTS.forEach((part, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const px = x + 16 + col * 122;
    const py = y + 141 + row * 15;
    const value = campaign.hull[part];
    ctx.fillStyle = value > 60 ? 'rgba(240,230,210,0.92)'
      : value > 35 ? '#ffd166' : '#ff8a6b';
    const short = { envelope:'envelope', 'port engine':'port eng.', 'starboard engine':'stbd eng.', rudder:'rudder', 'cargo net':'cargo net', gondola:'gondola' }[part];
    ctx.fillText(`${short} ${Math.round(value)}%`, px, py);
  });
  ctx.restore();
}

export function drawDecisionPanel(ctx, decision, x, y, w = 560) {
  if (w < 450) {
    // Side panel: the action centre stays clear, choices stack.
    const h = 250;
    panel(ctx, x, y, w, h, 'rgba(52,14,44,0.93)');
    ctx.save();
    drawCaptainPortrait(ctx, x + 52, y + 54, 92, decision.captain);
    ctx.font = font(16, 900);
    ctx.fillStyle = '#ff9d7a';
    ctx.fillText('MANIFEST READ', x + 108, y + 32);
    ctx.fillText('PIRATE INTERCEPT', x + 108, y + 54);
    ctx.font = font(16.5, 800);
    ctx.fillStyle = '#fff3cf';
    wrapText(ctx, decision.captain.name, x + 108, y + 78, w - 122, 20);
    ctx.font = font(14.5, 700);
    ctx.fillStyle = 'rgba(255,232,200,0.92)';
    wrapText(ctx, `"${decision.captain.radio}"`, x + 16, y + 116, w - 32, 19);
    choiceBox(ctx, x + 12, y + 134, w - 24, 54, '[1] SURRENDER',
      `${decision.surrenderText} · grade cap ${decision.gradeCap}`, '#a02040');
    choiceBox(ctx, x + 12, y + 192, w - 24, 54, '[2] RUN',
      `burn ${decision.runFuelKg}kg fuel · hull risk ${decision.runHullRisk}% · keep prize`, '#0f7a5c');
    ctx.restore();
    return;
  }
  const h = 202;
  panel(ctx, x, y, w, h, 'rgba(52,14,44,0.92)');
  ctx.save();
  drawCaptainPortrait(ctx, x + 76, y + 66, 136, decision.captain);
  ctx.font = font(17, 900);
  ctx.fillStyle = '#ff9d7a';
  ctx.fillText('MANIFEST READ — PIRATE INTERCEPT', x + 156, y + 34);
  ctx.font = font(19, 800);
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(`${decision.captain.name}`, x + 156, y + 60);
  ctx.font = font(16, 700);
  ctx.fillStyle = 'rgba(255,232,200,0.92)';
  wrapText(ctx, `"${decision.captain.radio}"`, x + 156, y + 84, w - 174, 20);
  const bw = (w - 36) / 2;
  choiceBox(ctx, x + 12, y + 122, bw, 70, '[1] SURRENDER',
    `${decision.surrenderText} · grade cap ${decision.gradeCap}`, '#a02040');
  choiceBox(ctx, x + 24 + bw, y + 122, bw, 70, '[2] RUN',
    `burn ${decision.runFuelKg}kg fuel · hull risk ${decision.runHullRisk}% · keep prize`, '#0f7a5c');
  ctx.restore();
}

function choiceBox(ctx, x, y, w, h, title, body, fill) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,160,0.75)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  const compact = h < 60;
  ctx.font = font(compact ? 17 : 19, 900);
  ctx.fillStyle = '#fff8e6';
  ctx.fillText(title, x + 14, y + (compact ? 21 : 25));
  ctx.font = font(compact ? 12.5 : 13.5, 700);
  ctx.fillStyle = 'rgba(255,240,214,0.95)';
  wrapText(ctx, body, x + 14, y + (compact ? 39 : 46), w - 26, compact ? 14 : 16);
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}

export function drawControlsFooter(ctx, text) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,22,0.78)';
  ctx.fillRect(0, H_FOOTER, 1280, 720 - H_FOOTER);
  ctx.font = font(13.5, 700);
  ctx.fillStyle = 'rgba(255,236,200,0.94)';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, H_FOOTER + 21);
  ctx.restore();
}
const H_FOOTER = 690;
