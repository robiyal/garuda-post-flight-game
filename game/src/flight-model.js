// GARUDA POST flight model: throttle/turn discipline, fuel and hull
// damage turn each sortie into decisions. Every number the HUD and the
// manifest panel show is computed here, by the same code that resolves it.
import { SORTIES, captainById, parcelValue, sortieValue } from './catalog-data.js';

export const HULL_PARTS = [
  'envelope', 'port engine', 'starboard engine', 'rudder', 'cargo net', 'gondola',
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newCampaign(seed) {
  return {
    seed, rng: mulberry32(seed),
    sortieIndex: 0, scoreCr: 0, bestCr: 0,
    fuelKg: 120, stormMinutesLeft: 240,
    hull: Object.fromEntries(HULL_PARTS.map((p) => [p, 100])),
    refits: [], decoyArmed: false,
    deliveredTotal: 0, surrenders: 0, runs: 0,
    sortieScores: [], incidents: [], recorder: [],
  };
}

export function hullAverage(campaign) {
  const parts = Object.values(campaign.hull);
  return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);
}

export function worstHullPart(campaign) {
  return HULL_PARTS.reduce((worst, part) =>
    (campaign.hull[part] < campaign.hull[worst] ? part : worst), HULL_PARTS[0]);
}

export function startSortie(campaign) {
  const sortie = SORTIES[campaign.sortieIndex];
  const tailwind = campaign.refits.includes('tailwind-sails');
  return {
    sortie,
    x: 0, altitudeFt: 2400, speedKt: tailwind ? 92 : 80,
    headingDeg: 118, pitch: 0, roll: 0, throttle: 0.62,
    flaps: false, gear: false, brakes: false,
    windKt: 14 + sortie.id * 2, windDir: 'NW',
    parcelsAboard: sortie.parcels.map((name, i) => ({
      name, valueCr: parcelValue(sortie.id, i), prize: i === 7, delivered: false,
    })),
    nextDrop: 0, ringAt: 0.16, combo: 0, bestCombo: 0,
    clockSec: 196 - sortie.id * 6, elapsedSec: 0,
    captainMet: false, decision: null, landed: false, crashed: false,
    trace: [],
  };
}

export function distanceNmLeft(flight) {
  return Math.max(0, Math.round(flight.sortie.nm * (1 - flight.x)));
}

export function manifestRiskPct(flight) {
  if (!flight.sortie.captain || flight.captainMet) return flight.captainMet ? 0 : 6;
  const aboard = flight.parcelsAboard.filter((p) => !p.delivered);
  const prize = aboard.find((p) => p.prize);
  return prize ? 38 + flight.sortie.id * 4 : 12;
}

// The binary decision a captain forces: surrender costs exact cr and caps
// the grade; running burns exact fuel and opens a stated hull risk.
export function manifestDecision(campaign, flight) {
  const captain = captainById(flight.sortie.captain);
  if (!captain) return null;
  const aboard = flight.parcelsAboard.filter((p) => !p.delivered);
  const prize = aboard.find((p) => p.prize) || aboard[aboard.length - 1];
  let surrenderCr = prize.valueCr;
  let surrenderText = `lose the ${prize.name} (${prize.valueCr.toLocaleString('en-US')}cr)`;
  if (captain.id === 2) {
    const dearest = [...aboard].sort((a, b) => b.valueCr - a.valueCr).slice(0, 2);
    surrenderCr = dearest.reduce((s, p) => s + p.valueCr, 0);
    surrenderText = `lose 2 dearest parcels (${surrenderCr.toLocaleString('en-US')}cr)`;
  }
  if (captain.id === 4) {
    surrenderCr = Math.round(prize.valueCr * 0.4);
    surrenderText = `pay harbour tax ${surrenderCr.toLocaleString('en-US')}cr`;
  }
  if (captain.id === 5 && flight.sortie.id === 7) {
    const extra = aboard.find((p) => !p.prize);
    surrenderCr = prize.valueCr + (extra ? extra.valueCr : 0);
    surrenderText = `lose prize + ${extra ? extra.name : 'one parcel'} (${surrenderCr.toLocaleString('en-US')}cr)`;
  }
  const rigging = campaign.refits.includes('storm-rigging') ? 10 : 0;
  return {
    captain, prizeName: prize.name, prizeCr: prize.valueCr,
    surrenderCr, surrenderText, gradeCap: 'B',
    runFuelKg: captain.runFuelKg,
    runHullRisk: Math.max(5, captain.runHullRisk - rigging),
    decoyReady: campaign.decoyArmed,
  };
}

export function resolveDecision(campaign, flight, choice) {
  const decision = flight.decision;
  if (!decision) return null;
  flight.captainMet = true;
  flight.decision = null;
  if (choice === 'surrender') {
    if (decision.decoyReady) {
      campaign.decoyArmed = false;
      campaign.incidents.push(`Sortie ${flight.sortie.id}: decoy manifest read, prize kept`);
      return { outcome: 'decoy', text: 'The decoy parcel sails away. The prize stays aboard.' };
    }
    campaign.surrenders += 1;
    const prize = flight.parcelsAboard.find((p) => p.prize && !p.delivered);
    if (prize && decision.captain.id !== 4) prize.delivered = 'surrendered';
    campaign.incidents.push(
      `Sortie ${flight.sortie.id}: surrendered to ${decision.captain.name}, -${decision.surrenderCr}cr`);
    return { outcome: 'surrender', text: `Surrendered: -${decision.surrenderCr.toLocaleString('en-US')}cr, grade capped at B.` };
  }
  campaign.runs += 1;
  campaign.fuelKg = Math.max(0, campaign.fuelKg - decision.runFuelKg);
  const hit = campaign.rng() * 100 < decision.runHullRisk;
  let text = `Ran: burned ${decision.runFuelKg}kg, kept the prize.`;
  if (hit) {
    const part = HULL_PARTS[Math.floor(campaign.rng() * HULL_PARTS.length)];
    const damage = 12 + Math.floor(campaign.rng() * 16);
    campaign.hull[part] = Math.max(0, campaign.hull[part] - damage);
    text = `Ran: burned ${decision.runFuelKg}kg, ${part} torn -${damage}%.`;
    campaign.incidents.push(`Sortie ${flight.sortie.id}: ran from ${decision.captain.name}, ${part} -${damage}%`);
  } else {
    campaign.incidents.push(`Sortie ${flight.sortie.id}: outran ${decision.captain.name} clean`);
  }
  return { outcome: 'run', text };
}

export function dropParcel(campaign, flight) {
  const parcel = flight.parcelsAboard[flight.nextDrop];
  if (!parcel) return null;
  const ringError = Math.abs(flight.x - flight.ringAt);
  const onRing = ringError < 0.045 && flight.altitudeFt > 700 && flight.altitudeFt < 4200;
  parcel.delivered = onRing ? true : 'missed';
  flight.nextDrop += 1;
  flight.ringAt = Math.min(0.92, flight.ringAt + 0.105);
  if (onRing) {
    flight.combo += 1;
    flight.bestCombo = Math.max(flight.bestCombo, flight.combo);
    campaign.deliveredTotal += 1;
    const bonus = flight.combo >= 4 ? Math.round(parcel.valueCr * 0.25) : 0;
    campaign.scoreCr += parcel.valueCr + bonus;
    return { parcel, onRing, bonus, combo: flight.combo };
  }
  flight.combo = 0;
  return { parcel, onRing, bonus: 0, combo: 0 };
}

export function goalsMet(campaign, flight) {
  const delivered = flight.parcelsAboard.filter((p) => p.delivered === true).length;
  const prize = flight.parcelsAboard.find((p) => p.prize);
  return [
    delivered === 8,
    prize.delivered === true,
    hullAverage(campaign) > 60,
    campaign.fuelKg >= 10,
    campaign.surrenders === 0,
    flight.landed === true && flight.elapsedSec < flight.clockSec,
  ];
}

export function sortieGrade(campaign, flight) {
  const met = goalsMet(campaign, flight).filter(Boolean).length;
  const deliveredCr = flight.parcelsAboard
    .filter((p) => p.delivered === true).reduce((s, p) => s + p.valueCr, 0);
  const share = deliveredCr / sortieValue(flight.sortie.id);
  let grade = share >= 0.95 && met >= 5 ? 'S'
    : share >= 0.8 ? 'A' : share >= 0.6 ? 'B' : share >= 0.4 ? 'C' : 'D';
  if (campaign.surrenders > 0 && (grade === 'S' || grade === 'A')) grade = 'B';
  return { grade, met, deliveredCr, share };
}

export function stepFlight(campaign, flight, input, dt) {
  if (flight.landed || flight.crashed || flight.decision) return;
  flight.elapsedSec += dt;
  const tailwind = campaign.refits.includes('tailwind-sails');
  const cruise = (tailwind ? 104 : 92);
  const targetSpeed = 34 + flight.throttle * (cruise - 34)
    - (flight.flaps ? 12 : 0) - (flight.gear ? 7 : 0) - (flight.brakes ? 16 : 0)
    - Math.max(0, flight.pitch) * 22;
  flight.speedKt += (targetSpeed - flight.speedKt) * Math.min(1, dt * 0.55);
  flight.roll += ((input.roll * 0.72) - flight.roll) * Math.min(1, dt * 3.2);
  flight.headingDeg = (flight.headingDeg + flight.roll * dt * 16 + 360) % 360;
  flight.pitch += ((input.pitch * 0.5) - flight.pitch) * Math.min(1, dt * 2.6);
  const climbFpm = flight.pitch * 1450 + (flight.speedKt - 58) * 9
    - (flight.flaps ? -140 : 0);
  flight.altitudeFt = Math.max(0, flight.altitudeFt + (climbFpm / 60) * dt);
  // Route progress is compressed so a sortie flies in 1-2 minutes of
  // real time; longer legs still take longer and burn more.
  const effectiveNm = 140 + flight.sortie.nm * 0.55;
  flight.x = Math.min(1, flight.x + (flight.speedKt / 3600 / effectiveNm) * dt * 220);
  const burn = (0.04 + flight.throttle * flight.throttle * 0.16)
    * (tailwind ? 0.85 : 1) * dt;
  campaign.fuelKg = Math.max(0, campaign.fuelKg - burn);
  flight.windKt = 12 + flight.sortie.id * 2
    + Math.sin(flight.elapsedSec * 0.37 + flight.sortie.id) * 6;
  if (flight.trace.length === 0 || flight.elapsedSec - flight.trace[flight.trace.length - 1].t > 2) {
    flight.trace.push({ t: flight.elapsedSec, alt: flight.altitudeFt, spd: flight.speedKt });
  }
  if (flight.sortie.captain && !flight.captainMet && flight.x > 0.52) {
    flight.decision = manifestDecision(campaign, flight);
  }
  if (campaign.fuelKg <= 0 && flight.altitudeFt < 500) flight.crashed = 'fuel';
  if (flight.altitudeFt <= 40 && flight.x < 0.97) {
    const gentle = flight.speedKt < 62 && flight.gear;
    if (!gentle) {
      flight.crashed = 'terrain';
      const part = worstHullPart(campaign);
      campaign.hull[part] = Math.max(0, campaign.hull[part] - 38);
    } else {
      flight.altitudeFt = 120;
    }
  }
  if (flight.x >= 0.985) {
    if (flight.gear && flight.speedKt < 74 && flight.altitudeFt < 1500) {
      flight.landed = true;
    } else if (flight.altitudeFt < 260) {
      flight.crashed = 'runway';
    }
  }
}

export function applyTurnaround(campaign, choiceId, refitId) {
  if (choiceId === 'refuel') {
    campaign.fuelKg += 40;
    campaign.stormMinutesLeft -= 9;
    campaign.incidents.push('Turnaround: refuel +40kg, -9 storm minutes');
  } else if (choiceId === 'repair') {
    const worst = worstHullPart(campaign);
    campaign.hull[worst] = Math.min(100, campaign.hull[worst] + 35);
    campaign.stormMinutesLeft -= 11;
    campaign.incidents.push(`Turnaround: repaired ${worst} +35%, -11 storm minutes`);
  } else if (choiceId === 'refit' && refitId && !campaign.refits.includes(refitId)) {
    campaign.refits.push(refitId);
    if (refitId === 'manifest-decoy') campaign.decoyArmed = true;
    campaign.stormMinutesLeft -= 5;
    campaign.incidents.push(`Turnaround: fitted ${refitId}, -5 storm minutes`);
  }
}
