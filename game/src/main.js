// GARUDA POST — deliver 72 parcels across a living archipelago while
// 5 pirate captains read your manifest. Keyboard + mouse, offline,
// synthesized sound, seeded runs (?seed=12345), screenshot scenes
// (?shot=cover|title|turnaround|recorder|loss).
import {
  drawSky, drawAirship, drawTargetRing, drawRunwayIsland, font, panel, roundRect,
} from './sky-render.js';
import {
  bigNumber, drawGaugeStrip, drawGoalsChecklist, drawChart,
  drawDamageDiagram, drawDecisionPanel, drawControlsFooter, formatClock,
} from './cockpit-hud.js';
import {
  drawTitleScreen, drawCockpitScreen, drawTurnaroundScreen, drawRecorderScreen, drawLossScreen,
} from './screens.js';
import {
  newCampaign, startSortie, stepFlight, dropParcel, resolveDecision,
  applyTurnaround, sortieGrade, manifestDecision, hullAverage,
} from './flight-model.js';
import { SORTIES, CAPTAINS } from './catalog-data.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 19);
const shot = params.get('shot');

let campaign = newCampaign(seed);
let flight = startSortie(campaign);
let screen = 'title';
let message = '';
let messageUntil = 0;
let turnaroundPick = 1;
let audio = null;
const keys = {};
const input = { pitch: 0, roll: 0 };

function beep(freq, dur = 0.12, type = 'sine', gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch (err) { /* sound is optional */ }
}

function say(text, seconds = 3.4) {
  message = text;
  messageUntil = performance.now() / 1000 + seconds;
}

function beginSortie() {
  flight = startSortie(campaign);
  screen = 'fly';
  say(`Sortie ${flight.sortie.id}: ${flight.sortie.name} — ${flight.sortie.from} → ${flight.sortie.to}, ${flight.sortie.nm} NM. Drop 8 parcels on the rings.`);
}

function finishSortie() {
  const result = sortieGrade(campaign, flight);
  campaign.sortieScores[campaign.sortieIndex] = result.deliveredCr;
  campaign.recorder.push(...flight.trace);
  campaign.bestCr = Math.max(campaign.bestCr, campaign.scoreCr);
  if (campaign.sortieIndex >= SORTIES.length - 1) {
    screen = 'recorder';
    beep(880, 0.3, 'triangle', 0.07);
    return;
  }
  campaign.sortieIndex += 1;
  screen = 'turnaround';
  say(`Landed at ${flight.sortie.to}. Grade ${result.grade}, ${result.met}/6 goals. Pick 1 turnaround.`);
}

// Screenshot scene: sortie 9, Kapten Dewi has read the manifest and the
// Garuda Post Charter (1,800cr) is the prize. All numbers from the model.
function stageCoverScene() {
  campaign = newCampaign(seed);
  campaign.sortieIndex = 8;
  campaign.scoreCr = 28540;
  campaign.bestCr = 31205;
  campaign.fuelKg = 64;
  campaign.deliveredTotal = 64;
  campaign.runs = 3;
  campaign.hull = {
    envelope: 72, 'port engine': 88, 'starboard engine': 81,
    rudder: 93, 'cargo net': 67, gondola: 90,
  };
  campaign.refits = ['tailwind-sails'];
  flight = startSortie(campaign);
  flight.x = 0.58;
  flight.altitudeFt = 2860;
  flight.speedKt = 96;
  flight.headingDeg = 118;
  flight.throttle = 0.78;
  flight.elapsedSec = 60;
  flight.combo = 8;
  flight.bestCombo = 8;
  flight.nextDrop = 6;
  flight.ringAt = 0.73;
  flight.parcelsAboard.forEach((parcel, i) => {
    if (i < 6) parcel.delivered = true;
  });
  flight.decision = manifestDecision(campaign, flight);
  screen = 'fly';
}

function stageCockpitScene() {
  stageCoverScene();
  flight.altitudeFt = 820;
  flight.speedKt = 64;
  flight.throttle = 0.42;
  flight.gear = true;
  flight.flaps = true;
  flight.decision = null;
  screen = 'cockpit';
}

function stageRecorderScene() {
  campaign = newCampaign(seed);
  campaign.sortieIndex = 8;
  campaign.scoreCr = 30600;
  campaign.bestCr = 31205;
  campaign.deliveredTotal = 69;
  campaign.runs = 4;
  campaign.surrenders = 0;
  campaign.hull = {
    envelope: 78, 'port engine': 86, 'starboard engine': 82,
    rudder: 91, 'cargo net': 65, gondola: 89,
  };
  campaign.sortieScores = SORTIES.map((s, i) =>
    Math.round((120 + i * 60) * 10 * (0.9 + (i % 3) * 0.04)));
  campaign.incidents = [
    'Sortie 7: ran from Kapten Dewi "Garuda Hunter", burned 18kg, envelope -14%',
    'Turnaround: repaired envelope +35%, -11 storm minutes',
    'Sortie 9: Garuda Post Charter delivered on the ring, combo ×8',
  ];
  flight = startSortie(campaign);
  screen = 'recorder';
}

function stageTurnaroundScene() {
  campaign = newCampaign(seed);
  campaign.sortieIndex = 6;
  campaign.fuelKg = 38;
  campaign.stormMinutesLeft = 96;
  campaign.hull = {
    envelope: 54, 'port engine': 82, 'starboard engine': 77,
    rudder: 88, 'cargo net': 63, gondola: 90,
  };
  campaign.refits = ['storm-rigging'];
  flight = startSortie(campaign);
  screen = 'turnaround';
  turnaroundPick = 1;
}

function stageLossScene() {
  campaign = newCampaign(seed);
  campaign.sortieIndex = 6;
  campaign.scoreCr = 17420;
  campaign.deliveredTotal = 41;
  campaign.fuelKg = 9;
  campaign.runs = 2;
  campaign.hull = {
    envelope: 38, 'port engine': 61, 'starboard engine': 57,
    rudder: 70, 'cargo net': 44, gondola: 66,
  };
  flight = startSortie(campaign);
  flight.crashed = 'terrain';
  screen = 'loss';
}

function drawFlightScene(t) {
  const storm = flight.sortie.threat.includes('storm') ? 0.62 : 0.42;
  drawSky(ctx, t, storm);

  // Pirate ship: second-largest subject whenever a captain threatens.
  const captain = flight.sortie.captain ? CAPTAINS[flight.sortie.captain - 1] : null;
  if (captain && !flight.captainMet) {
    drawAirship(ctx, 1012, 216, 0.48, {
      roll: -0.04, t: t + 2, pirate: true, flip: true,
      hull: '#7a2e35', hullDark: '#471a20', stripe: '#d9a441',
      label: captain.ship.toUpperCase(),
    });
  }

  drawRunwayIsland(ctx, 640, 548, 0.72);

  // The courier, dominant, banking with the pilot's roll.
  const bob = Math.sin(t * 1.3) * 7;
  drawAirship(ctx, 575, 232 + bob, 0.92, {
    roll: flight.roll * 0.32 - 0.02, t,
    damage: 100 - hullAverage(campaign),
  });

  const ringX = 688 + (flight.ringAt - flight.x) * 900;
  if (ringX > 420 && ringX < 880) {
    drawTargetRing(ctx, ringX, 466, 46, t,
      `DROP RING · parcel ${Math.min(8, flight.nextDrop + 1)}/8`);
  }

  // Big flight numbers: storm timer, score, combo, best.
  panel(ctx, 18, 14, 560, 92, 'rgba(10,40,54,0.82)');
  bigNumber(ctx, 38, 30, 'SORTIE CLOCK', formatClock(flight.clockSec - flight.elapsedSec), '', '#ffd166');
  bigNumber(ctx, 238, 30, 'SCORE', campaign.scoreCr.toLocaleString('en-US'), 'cr');
  ctx.save();
  ctx.font = font(13, 800);
  ctx.fillStyle = 'rgba(255,222,160,0.92)';
  ctx.fillText('BEST', 452, 42);
  ctx.font = font(19, 900);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`${campaign.bestCr.toLocaleString('en-US')}cr`, 452, 66);
  ctx.restore();
  ctx.save();
  ctx.textAlign = 'center';
  if (flight.combo >= 3) {
    ctx.font = font(46, 900);
    ctx.fillStyle = '#8fe3a8';
    ctx.shadowColor = 'rgba(60,255,140,0.55)';
    ctx.shadowBlur = 16;
    ctx.fillText(`ON ROUTE! ×${flight.combo}`, 706, 66);
    ctx.shadowBlur = 0;
  }
  ctx.font = font(16, 800);
  const sortieLine = `Sortie ${flight.sortie.id}/9 · ${flight.sortie.name} · ${flight.sortie.from} → ${flight.sortie.to}`;
  const slw = ctx.measureText(sortieLine).width;
  ctx.fillStyle = 'rgba(8,13,28,0.82)';
  roundRect(ctx, 640 - slw / 2 - 14, 74, slw + 28, 30, 9); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,214,0.98)';
  ctx.fillText(sortieLine, 640, 95);
  ctx.restore();

  // Altitude / speed / heading, the brief's HUD trio, readable shrunk.
  panel(ctx, 972, 14, 290, 92, 'rgba(64,20,74,0.84)');
  ctx.save();
  ctx.font = font(15, 800);
  ctx.fillStyle = 'rgba(255,222,160,0.92)';
  ctx.fillText('ALT        SPEED      HEADING', 992, 40);
  ctx.font = font(34, 900);
  ctx.fillStyle = '#fff3cf';
  ctx.fillText(
    `${Math.round(flight.altitudeFt)}ft  ${Math.round(flight.speedKt)}kt  ${String(Math.round(flight.headingDeg)).padStart(3, '0')}°`,
    990, 84);
  ctx.restore();

  drawGoalsChecklist(ctx, campaign, flight, 18, 118);
  drawChart(ctx, flight, 18, 322);

  if (flight.decision) {
    drawDecisionPanel(ctx, flight.decision, 886, 334, 376);
  } else if (message && performance.now() / 1000 < messageUntil) {
    panel(ctx, 330, 500, 620, 58, 'rgba(8,13,28,0.85)');
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = font(18, 800);
    ctx.fillStyle = '#fff3cf';
    ctx.fillText(message, 640, 536);
    ctx.restore();
  }

  drawGaugeStrip(ctx, campaign, flight);
  drawControlsFooter(ctx,
    'UP/DOWN pitch · LEFT/RIGHT roll · Q/E rudder · W/S throttle · F flaps · G gear · B brakes · C cockpit view · SPACE drop parcel · 1 surrender · 2 run');
}

function draw(t) {
  if (screen === 'title') drawTitleScreen(ctx, campaign, t);
  else if (screen === 'cockpit') drawCockpitScreen(ctx, campaign, flight, t);
  else if (screen === 'turnaround') drawTurnaroundScreen(ctx, campaign, t, turnaroundPick);
  else if (screen === 'recorder') drawRecorderScreen(ctx, campaign, t, 'S');
  else if (screen === 'loss') drawLossScreen(ctx, campaign, flight, t);
  else drawFlightScene(t);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if ((screen === 'fly' || screen === 'cockpit') && !shot) {
    input.pitch = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0);
    input.roll = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
    if (keys.KeyW) flight.throttle = Math.min(1, flight.throttle + dt * 0.5);
    if (keys.KeyS) flight.throttle = Math.max(0, flight.throttle - dt * 0.5);
    if (keys.KeyQ) flight.headingDeg = (flight.headingDeg - dt * 22 + 360) % 360;
    if (keys.KeyE) flight.headingDeg = (flight.headingDeg + dt * 22) % 360;
    flight.brakes = Boolean(keys.KeyB);
    stepFlight(campaign, flight, input, dt);
    if (flight.landed) finishSortie();
    else if (flight.crashed) {
      screen = 'loss';
      beep(120, 0.5, 'sawtooth', 0.06);
    }
  }
  draw(now / 1000);
  requestAnimationFrame(frame);
}

function chooseDecision(choice) {
  if (!flight.decision) return;
  const result = resolveDecision(campaign, flight, choice);
  if (result) say(result.text, 4.2);
  beep(choice === 'run' ? 660 : 330, 0.18, 'triangle', 0.06);
}

function chooseTurnaround(index) {
  const ids = ['refuel', 'repair', 'refit'];
  const refit = ['storm-rigging', 'manifest-decoy', 'tailwind-sails']
    .find((id) => !campaign.refits.includes(id));
  applyTurnaround(campaign, ids[index], refit);
  beep(740, 0.16, 'triangle', 0.06);
  beginSortie();
}

window.addEventListener('keydown', (event) => {
  keys[event.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
    event.preventDefault();
  }
  if (screen === 'title' && event.code === 'Enter') beginSortie();
  else if (screen === 'loss' && event.code === 'Enter') {
    campaign = newCampaign(seed);
    screen = 'title';
  } else if (screen === 'recorder' && event.code === 'Enter') {
    campaign = newCampaign(seed);
    screen = 'title';
  } else if (screen === 'turnaround') {
    if (event.code === 'Digit1') chooseTurnaround(0);
    if (event.code === 'Digit2') chooseTurnaround(1);
    if (event.code === 'Digit3') chooseTurnaround(2);
  } else if (screen === 'fly' || screen === 'cockpit') {
    if (event.code === 'KeyC') screen = screen === 'fly' ? 'cockpit' : 'fly';
    if (event.code === 'Digit1') chooseDecision('surrender');
    if (event.code === 'Digit2') chooseDecision('run');
    if (event.code === 'KeyF') flight.flaps = !flight.flaps;
    if (event.code === 'KeyG') flight.gear = !flight.gear;
    if (event.code === 'Space' && !flight.decision) {
      const result = dropParcel(campaign, flight);
      if (result) {
        say(result.onRing
          ? `${result.parcel.name} delivered +${result.parcel.valueCr.toLocaleString('en-US')}cr${result.bonus ? ` + combo bonus ${result.bonus}cr` : ''} · ON ROUTE ×${result.combo}`
          : `${result.parcel.name} missed the ring. Combo reset.`);
        beep(result.onRing ? 920 : 220, 0.16, 'triangle', 0.06);
      }
    }
  }
});
window.addEventListener('keyup', (event) => { keys[event.code] = false; });

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (1280 / rect.width);
  const y = (event.clientY - rect.top) * (720 / rect.height);
  if (screen === 'title') beginSortie();
  else if (screen === 'turnaround') {
    const index = Math.floor((x - 86) / 384);
    if (y > 356 && y < 594 && index >= 0 && index <= 2) chooseTurnaround(index);
  } else if (screen === 'fly' && flight.decision) {
    if (x > 886 && y > 468 && y < 584) chooseDecision(y < 526 ? 'surrender' : 'run');
  }
});

if (shot === 'cover') stageCoverScene();
else if (shot === 'turnaround') stageTurnaroundScene();
else if (shot === 'recorder') stageRecorderScene();
else if (shot === 'loss') stageLossScene();
else if (shot === 'cockpit') stageCockpitScene();
else if (shot === 'title') screen = 'title';

// Headless playability proof (?selftest=1): a heuristic pilot flies a
// full sortie through the real model — drops, captain decision, landing.
function runSelftest() {
  const checks = [];
  const c = newCampaign(19);
  c.sortieIndex = 6; // Malacca Gauntlet, Kapten Dewi aboard the manifest
  const f = startSortie(c);
  let guard = 0;
  while (!f.landed && !f.crashed && guard < 4000) {
    guard += 1;
    if (f.decision) {
      const result = resolveDecision(c, f, 'run');
      checks.push(Boolean(result && result.outcome === 'run'));
      continue;
    }
    f.throttle = f.x > 0.9 ? 0.32 : 0.72;
    f.gear = f.x > 0.9;
    f.flaps = f.x > 0.9;
    const wantAlt = f.x > 0.92 ? 700 : 2400;
    const pitch = f.altitudeFt < wantAlt - 120 ? 0.7
      : f.altitudeFt > wantAlt + 120 ? -0.7 : 0;
    stepFlight(c, f, { pitch, roll: 0 }, 0.12);
    if (f.nextDrop < 8 && Math.abs(f.x - f.ringAt) < 0.012) {
      dropParcel(c, f);
    }
  }
  checks.push(f.landed === true);
  checks.push(c.deliveredTotal >= 6);
  checks.push(c.fuelKg > 0);
  const before = c.fuelKg;
  applyTurnaround(c, 'refuel');
  checks.push(c.fuelKg === before + 40);
  const grade = sortieGrade(c, f);
  checks.push(['S', 'A', 'B', 'C', 'D'].includes(grade.grade));
  window.__selftest = checks.every(Boolean) ? 'pass' : 'fail';
  window.__selftestDone = true;
  window.__selftestDetail = {
    checks, landed: f.landed, crashed: f.crashed,
    delivered: c.deliveredTotal, fuelKg: Math.round(c.fuelKg), grade: grade.grade,
  };
}
if (params.get('selftest') === '1') runSelftest();

window.__gameState = () => ({
  screen, seed,
  sortie: flight.sortie.id, scoreCr: campaign.scoreCr,
  fuelKg: Math.round(campaign.fuelKg), hull: hullAverage(campaign),
  decision: flight.decision ? flight.decision.prizeName : null,
  deliveredTotal: campaign.deliveredTotal,
});
document.fonts.ready.then(() => {
  draw(performance.now() / 1000);
  window.__gameReady = true;
});
requestAnimationFrame(frame);
