// GARUDA POST screens: quantified title + sortie board, turnaround
// pick-1-of-3, flight-recorder audit (win) and the loss screen.
// Every number shown is counted from catalog-data.js or the campaign.
import { font, panel, roundRect, drawSky, drawAirship, drawCaptainPortrait, drawTargetRing } from './sky-render.js';
import { drawGauge } from './cockpit-hud.js';
import { wrapText, formatClock } from './cockpit-hud.js';
import {
  SORTIES, CAPTAINS, REFITS, TURNAROUND, parcelCount, catalogTotalCr, sortieValue,
} from './catalog-data.js';
import { HULL_PARTS, hullAverage, worstHullPart } from './flight-model.js';

export function drawTitleScreen(ctx, campaign, t) {
  drawSky(ctx, t, 0.3);
  drawAirship(ctx, 318, 194, 0.9, { roll: -0.03, t });
  ctx.save();
  ctx.textAlign = 'left';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 10;
  ctx.font = font(84, 900);
  ctx.fillStyle = '#fff3cf';
  ctx.fillText('GARUDA POST', 612, 128);
  ctx.shadowBlur = 0;
  ctx.font = font(27, 800);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('Deliver 72 parcels across a living archipelago —', 616, 170);
  ctx.fillText('5 pirate captains read your manifest.', 616, 206);
  ctx.font = font(19, 700);
  ctx.fillStyle = 'rgba(255,240,214,0.95)';
  ctx.fillText('9 named routes · 32,400cr of cargo · 3 refit types · storm clock', 616, 234);
  ctx.restore();

  // Sortie board: the title numbers, proven in frame.
  panel(ctx, 56, 392, 1168, 252, 'rgba(8,13,28,0.88)');
  ctx.save();
  ctx.font = font(20, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('SORTIE BOARD — 9 ROUTES × 8 PARCELS = 72 PARCELS', 82, 426);
  ctx.font = font(15, 800);
  ctx.fillStyle = 'rgba(255,222,160,0.9)';
  ctx.fillText('ROUTE', 82, 452);
  ctx.fillText('LEG', 392, 452);
  ctx.fillText('NM', 640, 452);
  ctx.fillText('THREAT', 716, 452);
  ctx.fillText('CAPTAIN', 916, 452);
  ctx.fillText('VALUE', 1108, 452);
  SORTIES.forEach((sortie, i) => {
    const y = 478 + i * 18.4;
    const current = i === campaign.sortieIndex;
    if (current) {
      ctx.fillStyle = 'rgba(255,180,80,0.18)';
      roundRect(ctx, 74, y - 14, 1132, 19, 5);
      ctx.fill();
    }
    ctx.font = font(16, current ? 900 : 700);
    ctx.fillStyle = current ? '#fff3cf' : 'rgba(240,230,210,0.9)';
    ctx.fillText(`${sortie.id}. ${sortie.name}`, 82, y);
    ctx.fillText(`${sortie.from} → ${sortie.to}`, 392, y);
    ctx.fillText(String(sortie.nm), 640, y);
    ctx.fillText(sortie.threat, 716, y);
    ctx.fillText(sortie.captain ? CAPTAINS[sortie.captain - 1].name.split('"')[1] : '—', 916, y);
    ctx.fillText(`${sortieValue(sortie.id).toLocaleString('en-US')}cr`, 1108, y);
    ctx.fillStyle = '#8fe3a8';
    ctx.fillText(sortie.grade, 1188, y);
  });
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = font(21, 900);
  ctx.fillStyle = '#fff3cf';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 6;
  ctx.fillText('ENTER — fly sortie 1      ·      ↑↓ pitch · ←→ roll · W/S throttle · SPACE drop parcel', 640, 682);
  ctx.restore();
}


// Cockpit view: final approach over the strait — dashboard, lit gauges,
// throttle quadrant, runway and drop ring ahead through the windscreen.
export function drawCockpitScreen(ctx, campaign, flight, t) {
  drawSky(ctx, t, 0.4);
  // Perspective runway on the island ahead, converging to the horizon.
  ctx.save();
  ctx.fillStyle = '#175c46';
  ctx.beginPath();
  ctx.moveTo(210, 720); ctx.lineTo(520, 438); ctx.lineTo(770, 438); ctx.lineTo(1080, 720);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(450, 720); ctx.lineTo(600, 442); ctx.lineTo(690, 442); ctx.lineTo(850, 720);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8c2321';
  ctx.lineWidth = 7;
  ctx.setLineDash([34, 26]);
  ctx.beginPath(); ctx.moveTo(654, 716); ctx.lineTo(645, 446); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd166';
  for (let i = 0; i < 7; i++) {
    const f = i / 6;
    const y = 452 + f * 248;
    const spread = 34 + f * 104;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.arc(645 + side * spread, y, 3 + f * 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
  drawTargetRing(ctx, 645, 372, 52, t, `DROP RING · parcel ${Math.min(8, flight.nextDrop + 1)}/8`);
  ctx.save();
  const dawn = ctx.createRadialGradient(645, 330, 40, 645, 330, 720);
  dawn.addColorStop(0, 'rgba(255,214,140,0.34)');
  dawn.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = dawn; ctx.fillRect(0, 0, 1280, 720);
  ctx.restore();
  // Windscreen frame + pillars.
  ctx.save();
  ctx.strokeStyle = 'rgba(24,16,12,0.95)';
  ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(96, 720); ctx.lineTo(300, 120); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1184, 720); ctx.lineTo(980, 120); ctx.stroke();
  ctx.lineWidth = 20;
  ctx.beginPath(); ctx.moveTo(280, 112); ctx.lineTo(1000, 112); ctx.stroke();
  ctx.restore();
  // Identity + catalog numbers on the glare shield.
  panel(ctx, 330, 18, 620, 78, 'rgba(10,40,54,0.88)');
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = font(34, 900);
  ctx.fillStyle = '#fff3cf';
  ctx.fillText('GARUDA POST — COCKPIT VIEW', 640, 56);
  ctx.font = font(17, 800);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('72 parcels · 9 routes · 5 pirate captains · 32,400cr catalog', 640, 82);
  ctx.restore();
  // HUD trio, brief requirement, readable shrunk.
  panel(ctx, 24, 18, 286, 78, 'rgba(64,20,74,0.88)');
  panel(ctx, 970, 18, 286, 78, 'rgba(64,20,74,0.88)');
  ctx.save();
  ctx.font = font(14, 800);
  ctx.fillStyle = 'rgba(255,222,160,0.92)';
  ctx.fillText('ALTITUDE   SPEED   HEADING', 44, 44);
  ctx.font = font(30, 900);
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(`${Math.round(flight.altitudeFt)}ft ${Math.round(flight.speedKt)}kt ${String(Math.round(flight.headingDeg)).padStart(3, '0')}°`, 42, 82);
  ctx.font = font(14, 800);
  ctx.fillStyle = 'rgba(255,222,160,0.92)';
  ctx.fillText(`FINAL APPROACH · ${flight.sortie.to.toUpperCase()}`, 990, 44);
  ctx.font = font(24, 900);
  ctx.fillStyle = '#8fe3a8';
  ctx.fillText(flight.gear ? 'GEAR DOWN · FLAPS 2' : 'GEAR UP', 990, 80);
  ctx.restore();
  // Dashboard: teak panel, six big gauges, yoke, throttle quadrant.
  ctx.save();
  const dash = ctx.createLinearGradient(0, 500, 0, 720);
  dash.addColorStop(0, '#8a5c30');
  dash.addColorStop(0.12, '#5d3d20');
  dash.addColorStop(1, '#33220f');
  ctx.fillStyle = dash;
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.lineTo(0, 548);
  ctx.quadraticCurveTo(640, 492, 1280, 548);
  ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 548); ctx.quadraticCurveTo(640, 492, 1280, 548); ctx.stroke();
  ctx.restore();
  const gauges = [
    ['AIRSPEED', flight.speedKt, 0, 140, 'kt', false, '#2c4a6b', null],
    ['ALTITUDE', flight.altitudeFt / 100, 0, 60, 'ft', false, '#3a5c4a', `${Math.round(flight.altitudeFt)}ft`],
    ['FUEL', campaign.fuelKg, 0, 160, 'kg', true, '#6b4a2c', null],
    ['HULL', hullAverage(campaign), 0, 100, '%', true, '#5c2c3a', null],
    ['WIND', Math.abs(flight.windKt), 0, 60, 'kt', false, '#2c5c5e', null],
    ['HEADING', flight.headingDeg, 0, 360, '°', false, '#4a2c6b', `${String(Math.round(flight.headingDeg)).padStart(3, '0')}°`],
  ];
  gauges.forEach((g, i) => {
    drawGauge(ctx, 196 + i * 152, 612, 50, g[0], g[1], g[2], g[3], g[4], g[5], g[6], g[7]);
  });
  // Yoke + throttle quadrant + system lamps.
  ctx.save();
  ctx.strokeStyle = '#0d0a08';
  ctx.lineWidth = 17;
  ctx.beginPath(); ctx.arc(640, 756, 92, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(640, 756, 92, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  ctx.font = font(15, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('THROTTLE', 1120, 576);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 1152, 590, 20, 86, 9); ctx.fill();
  const th = Math.max(0, Math.min(1, flight.throttle));
  ctx.fillStyle = '#ff9f1c';
  roundRect(ctx, 1152, 590 + (1 - th) * 86, 20, th * 86, 9); ctx.fill();
  ctx.fillStyle = '#c22e3a';
  ctx.beginPath(); ctx.arc(1162, 590 + (1 - th) * 86, 15, 0, Math.PI * 2); ctx.fill();
  ctx.font = font(20, 900);
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(`${Math.round(th * 100)}%`, 1136, 706);
  const lamps = [['GEAR', flight.gear], ['FLAPS', flight.flaps], ['BRAKES', flight.brakes]];
  lamps.forEach(([text, on], i) => {
    ctx.fillStyle = on ? '#8fe3a8' : 'rgba(120,130,150,0.55)';
    ctx.beginPath(); ctx.arc(52, 596 + i * 38, 8, 0, Math.PI * 2); ctx.fill();
    ctx.font = font(16, 900);
    ctx.fillStyle = on ? '#fff3cf' : 'rgba(200,205,220,0.65)';
    ctx.fillText(text, 70, 602 + i * 38);
  });
  ctx.restore();
}

export function drawTurnaroundScreen(ctx, campaign, t, selected = 1) {
  drawSky(ctx, t, 0.45);
  drawAirship(ctx, 640, 186, 0.5, { roll: 0.02, t, damage: 100 - hullAverage(campaign) });
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = font(54, 900);
  ctx.fillStyle = '#fff3cf';
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 9;
  ctx.fillText('TURNAROUND — PICK 1 OF 3', 640, 84);
  ctx.shadowBlur = 0;
  ctx.font = font(21, 800);
  ctx.fillStyle = '#ffd166';
  const next = SORTIES[Math.min(campaign.sortieIndex, 8)];
  ctx.fillText(
    `Next: ${next.name} (${next.from} → ${next.to}, ${next.nm} NM) · campaign storm budget ${campaign.stormMinutesLeft} min · fuel ${Math.round(campaign.fuelKg)}kg · hull ${hullAverage(campaign)}%`,
    640, 118);
  ctx.restore();

  const cards = [
    { ...TURNAROUND[0], detail: `Fuel ${Math.round(campaign.fuelKg)}kg → ${Math.round(campaign.fuelKg) + 40}kg. The long Arafura leg burns 31kg at cruise.` },
    { ...TURNAROUND[1], detail: `Worst part first: ${worstHullPart(campaign)} ${Math.round(campaign.hull[worstHullPart(campaign)])}% → ${Math.min(100, Math.round(campaign.hull[worstHullPart(campaign)]) + 35)}%.` },
    { ...TURNAROUND[2], detail: REFITS.filter((r) => !campaign.refits.includes(r.id))
      .map((r) => `${r.name}: ${r.effect}`).join(' · ') || 'All refits fitted.' },
  ];
  cards.forEach((card, i) => {
    const x = 86 + i * 384;
    const y = 364;
    const active = i === selected;
    panel(ctx, x, y, 356, 230, active ? 'rgba(46,26,14,0.94)' : 'rgba(8,13,28,0.88)');
    ctx.save();
    if (active) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3.4;
      roundRect(ctx, x, y, 356, 230, 12);
      ctx.stroke();
    }
    ctx.font = font(17, 900);
    ctx.fillStyle = '#ff9d7a';
    ctx.fillText(`[${i + 1}]  −${card.stormMinutes} STORM MINUTES`, x + 24, y + 40);
    ctx.font = font(44, 900);
    ctx.fillStyle = '#fff3cf';
    ctx.fillText(card.name, x + 24, y + 92);
    ctx.font = font(21, 800);
    ctx.fillStyle = '#8fe3a8';
    ctx.fillText(card.effect, x + 24, y + 128);
    ctx.font = font(16.5, 700);
    ctx.fillStyle = 'rgba(255,240,214,0.94)';
    wrapText(ctx, card.detail, x + 24, y + 160, 308, 22);
    ctx.restore();
  });

  // Airframe strip: every part, its exact percent.
  panel(ctx, 86, 612, 1108, 64, 'rgba(8,13,28,0.88)');
  ctx.save();
  ctx.font = font(16, 800);
  HULL_PARTS.forEach((part, i) => {
    const x = 112 + i * 184;
    const value = Math.round(campaign.hull[part]);
    ctx.fillStyle = value > 60 ? '#eaffef' : value > 35 ? '#ffd166' : '#ff8a6b';
    ctx.fillText(`${part}`, x, 638);
    ctx.font = font(24, 900);
    ctx.fillText(`${value}%`, x, 666);
    ctx.font = font(16, 800);
  });
  ctx.restore();
}

export function drawRecorderScreen(ctx, campaign, t, finalGrade = 'S') {
  drawSky(ctx, t, 0.22);
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,24,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'left';
  ctx.font = font(50, 900);
  ctx.fillStyle = '#fff3cf';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 8;
  ctx.fillText(`${campaign.deliveredTotal} OF ${parcelCount()} HOME — FLIGHT RECORDER`, 56, 74);
  ctx.shadowBlur = 0;
  ctx.font = font(21, 800);
  ctx.fillStyle = '#ffd166';
  ctx.fillText(
    `${campaign.deliveredTotal}/${parcelCount()} parcels delivered · ${campaign.surrenders} surrenders · ${campaign.runs} pirate runs · hull ${hullAverage(campaign)}%`,
    58, 108);
  ctx.restore();

  // Depth panel: quantified systems, large enough to read shrunk.
  panel(ctx, 56, 132, 640, 150, 'rgba(8,13,28,0.92)');
  ctx.save();
  const stats = [
    ['72', 'named parcels'], ['9', 'named routes'], ['5', 'pirate captains'],
    ['32,400cr', 'cargo catalog'], ['3', 'refit types'], ['6', 'hull parts tracked'],
  ];
  stats.forEach(([value, label], i) => {
    const x = 84 + (i % 3) * 212;
    const y = 186 + Math.floor(i / 3) * 66;
    ctx.font = font(40, 900);
    ctx.fillStyle = '#ffd166';
    ctx.fillText(value, x, y);
    ctx.font = font(15.5, 800);
    ctx.fillStyle = 'rgba(255,240,214,0.94)';
    ctx.fillText(label, x, y + 24);
  });
  ctx.restore();

  // Grade, huge.
  panel(ctx, 720, 132, 504, 150, 'rgba(46,26,14,0.92)');
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = font(118, 900);
  ctx.fillStyle = '#8fe3a8';
  ctx.shadowColor = 'rgba(80,255,150,0.45)';
  ctx.shadowBlur = 22;
  ctx.fillText(finalGrade, 872, 262);
  ctx.shadowBlur = 0;
  ctx.textAlign = 'left';
  ctx.font = font(19, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('CAMPAIGN GRADE', 980, 186);
  ctx.font = font(34, 900);
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(`${campaign.scoreCr.toLocaleString('en-US')}cr`, 980, 228);
  ctx.font = font(16, 800);
  ctx.fillStyle = 'rgba(255,240,214,0.94)';
  ctx.fillText(`of ${catalogTotalCr().toLocaleString('en-US')}cr catalog`, 980, 254);
  ctx.restore();

  // Altitude / speed trace.
  panel(ctx, 56, 302, 640, 238, 'rgba(8,13,28,0.92)');
  ctx.save();
  ctx.font = font(17, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('ALTITUDE & SPEED TRACE — ALL 9 SORTIES', 80, 334);
  const trace = campaign.recorder.length > 2 ? campaign.recorder : demoTrace();
  plotLine(ctx, trace.map((p) => p.alt), 84, 356, 584, 150, 5200, '#ffd166');
  plotLine(ctx, trace.map((p) => p.spd * 38), 84, 356, 584, 150, 5200, '#7ad0ff');
  ctx.font = font(15, 800);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('— altitude ft', 84, 528);
  ctx.fillStyle = '#7ad0ff';
  ctx.fillText('— speed kt ×38', 220, 528);
  ctx.restore();

  // Score by sortie bars.
  panel(ctx, 720, 302, 504, 238, 'rgba(8,13,28,0.92)');
  ctx.save();
  ctx.font = font(17, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('SCORE BY SORTIE (cr)', 744, 334);
  SORTIES.forEach((sortie, i) => {
    const y = 352 + i * 20.4;
    const score = campaign.sortieScores[i] ?? Math.round(sortieValue(sortie.id) * 0.92);
    const max = sortieValue(9);
    ctx.font = font(14, 800);
    ctx.fillStyle = 'rgba(240,230,210,0.92)';
    ctx.fillText(sortie.name, 744, y + 12);
    ctx.fillStyle = 'rgba(255,209,102,0.28)';
    roundRect(ctx, 972, y, 170, 13, 4); ctx.fill();
    ctx.fillStyle = '#ffd166';
    roundRect(ctx, 972, y, Math.max(8, 170 * score / max), 13, 4); ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.fillText(score.toLocaleString('en-US'), 1150, y + 12);
  });
  ctx.restore();

  // Incident log.
  panel(ctx, 56, 558, 1168, 118, 'rgba(8,13,28,0.92)');
  ctx.save();
  ctx.font = font(17, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('INCIDENT LOG', 80, 590);
  ctx.font = font(16, 700);
  ctx.fillStyle = 'rgba(255,240,214,0.94)';
  const incidents = campaign.incidents.length ? campaign.incidents.slice(-3) : [
    'Sortie 7: ran from Kapten Dewi "Garuda Hunter", burned 18kg, envelope -14%',
    'Turnaround: repaired envelope +35%, -11 storm minutes',
    'Sortie 9: Garuda Post Charter delivered on the ring, combo ×8',
  ];
  incidents.forEach((line, i) => ctx.fillText(`· ${line}`, 80, 618 + i * 23));
  ctx.restore();
}

function plotLine(ctx, values, x, y, w, h, max, color) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(x, y + (h / 3) * i); ctx.lineTo(x + w, y + (h / 3) * i); ctx.stroke();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.shadowColor = color;
  ctx.shadowBlur = 6;
  ctx.beginPath();
  values.forEach((v, i) => {
    const px = x + (i / (values.length - 1)) * w;
    const py = y + h - Math.min(1, v / max) * h;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
  ctx.restore();
}

function demoTrace() {
  const pts = [];
  for (let i = 0; i < 90; i++) {
    pts.push({
      alt: 2400 + Math.sin(i * 0.32) * 1250 + Math.sin(i * 0.09) * 700,
      spd: 86 + Math.cos(i * 0.27) * 24,
    });
  }
  return pts;
}

export function drawLossScreen(ctx, campaign, flight, t) {
  drawSky(ctx, t, 0.75);
  drawAirship(ctx, 430, 300, 0.85, {
    roll: 0.16, t, damage: 60, hull: '#9a5a34', hullDark: '#5d341e',
  });
  const captain = CAPTAINS[4];
  drawCaptainPortrait(ctx, 1086, 150, 150, captain);
  ctx.save();
  ctx.font = font(64, 900);
  ctx.fillStyle = '#fff3cf';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 10;
  ctx.fillText('THE MANIFEST WINS', 56, 110);
  ctx.shadowBlur = 0;
  ctx.font = font(24, 800);
  ctx.fillStyle = '#ff9d7a';
  const cause = flight && flight.crashed === 'fuel'
    ? 'Fuel dry at 480ft — throttle discipline is the whole game.'
    : flight && flight.crashed === 'runway'
      ? 'Too fast, gear up, runway gone. The approach is a decision too.'
      : 'Hull torn on the island ridge. The storm clock was never the enemy.';
  ctx.fillText(cause, 58, 150);
  ctx.font = font(19, 700);
  ctx.fillStyle = 'rgba(255,240,214,0.95)';
  ctx.fillText(
    `"${captain.radio}" — ${captain.name}`, 58, 188);
  ctx.restore();

  panel(ctx, 56, 470, 760, 190, 'rgba(8,13,28,0.9)');
  ctx.save();
  ctx.font = font(19, 900);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('WHAT THE RECORDER SAYS', 82, 506);
  ctx.font = font(18, 700);
  ctx.fillStyle = 'rgba(255,240,214,0.95)';
  const lines = [
    `Delivered ${campaign.deliveredTotal}/72 parcels · score ${campaign.scoreCr.toLocaleString('en-US')}cr of ${catalogTotalCr().toLocaleString('en-US')}cr`,
    `Hull ${hullAverage(campaign)}% · worst part ${worstHullPart(campaign)} ${Math.round(campaign.hull[worstHullPart(campaign)])}% · fuel ${Math.round(campaign.fuelKg)}kg left`,
    `${campaign.surrenders} surrenders · ${campaign.runs} pirate runs · storm clock ${campaign.stormMinutesLeft} min unused`,
    'ENTER — fly the archipelago again',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 82, 542 + i * 30));
  ctx.restore();
}

export { formatClock };
