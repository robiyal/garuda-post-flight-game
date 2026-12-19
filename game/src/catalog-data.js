// GARUDA POST catalog: the numbers in the title, counted from this file.
// 9 sorties x 8 named parcels = 72 parcels. 5 pirate captains read the
// manifest. Parcel value rises 60cr per sortie; the 8th parcel of each
// sortie is the manifest prize at 3x, the one a captain demands.
// Catalog total: 8 x (120+180+...+600) + 2 x (120+180+...+600) = 32,400cr.

export const SORTIES = [
  { id: 1, name: 'Sunda Strait Run', from: 'Anyer', to: 'Bakauheni', nm: 42,
    threat: 'crosswind', captain: 0, grade: 'S',
    parcels: ['Krakatau Charts', 'Batik Silk Bolt', 'Coffee Beans Sack',
      'Lighthouse Oil', 'School Books Crate', 'Spare Propeller',
      'Wedding Letters', 'Volcano Survey Plates'] },
  { id: 2, name: 'Java Sea Post', from: 'Semarang', to: 'Surabaya', nm: 168,
    threat: 'rain squall', captain: 0, grade: 'A',
    parcels: ['Sugar Crates', 'Teak Planks Bundle', 'Radio Valves',
      'Fishing Nets', 'Medicine Chest', 'Tin Ingots', 'Photo Plates',
      "Harbourmaster's Seal"] },
  { id: 3, name: 'Karimata Crossing', from: 'Pontianak', to: 'Belitung', nm: 214,
    threat: 'manifest read', captain: 1, grade: 'A',
    parcels: ['Pepper Sacks', 'Rattan Chairs', 'Glass Lanterns',
      'Engine Gaskets', 'Salt Blocks', 'Dried Fish Crates', 'Map Folios',
      "Pearl Diver's Ledger"] },
  { id: 4, name: 'Makassar Strait', from: 'Balikpapan', to: 'Makassar', nm: 302,
    threat: 'manifest read', captain: 2, grade: 'B',
    parcels: ['Clove Bales', 'Copra Sacks', 'Brass Fittings', 'Sail Canvas',
      'Kerosene Drums', 'Coral Specimens', 'Mail for the Sultan',
      'Gold-Dust Vials'] },
  { id: 5, name: 'Flores Sea Mail', from: 'Makassar', to: 'Labuan Bajo', nm: 288,
    threat: 'storm front', captain: 3, grade: 'A',
    parcels: ['Ikat Weavings', 'Sandalwood Logs', 'Diving Helmets',
      'Fresh Water Casks', 'Guitar Strings', 'Turtle Charts', 'Seed Rice',
      'Dragon Island Relic'] },
  { id: 6, name: 'Banda Sea Deep Run', from: 'Ambon', to: 'Banda Neira', nm: 124,
    threat: 'manifest read', captain: 4, grade: 'S',
    parcels: ['Nutmeg Chests', 'Mace Sacks', 'Pearl Shell', 'Anchor Chains',
      'Storm Lanterns', "Botanist's Pressings", 'Rum for the Fort',
      'First Nutmeg Harvest'] },
  { id: 7, name: 'Malacca Gauntlet', from: 'Belawan', to: 'Batam', nm: 356,
    threat: 'manifest read', captain: 5, grade: 'B',
    parcels: ['Tin Ore Samples', 'Rubber Sheets', 'Opium-Free Tonic',
      'Telegraph Wire', 'Silk Umbrellas', 'Bank Drafts', 'Cinema Reels',
      "Straits Pilot's Compass"] },
  { id: 8, name: 'Arafura Long Haul', from: 'Kupang', to: 'Saumlaki', nm: 431,
    threat: 'storm + rematch', captain: 3, grade: 'A',
    parcels: ["Pearl Luggers' Pay", 'Dried Sea Cucumber', 'Mission Bells',
      'Kerosene for Lighthouses', 'Copra Oil', 'Shell Money',
      'Weather Instruments', 'Arafura Pearl Strand'] },
  { id: 9, name: "Bird's Head Final", from: 'Sorong', to: 'Manokwari', nm: 246,
    threat: 'manifest read', captain: 5, grade: '—',
    parcels: ['Bird-of-Paradise Plumes (sealed)', 'Quinine Crates',
      'Survey Tripods', 'Radio Batteries', 'Fresh Fruit Crates',
      'Carved Shields', 'Final Mailbag', 'Garuda Post Charter'] },
];

export const CAPTAINS = [
  { id: 1, name: 'Kapten Laras "Ledger" Wulandari', ship: 'Tinta Merah',
    demand: 'prize parcel only', runFuelKg: 12, runHullRisk: 18,
    radio: 'I read your manifest, postman. Hand over the prize, keep the rest.',
    coat: '#7a2e4f', skin: '#c98a5e', hair: '#1c1420', hat: '#3d1f33' },
  { id: 2, name: 'Kapten Bimo "Crosswind" Hartono', ship: 'Angin Samping',
    demand: '2 dearest parcels', runFuelKg: 14, runHullRisk: 24,
    radio: 'Nice cargo list. Shame if the wind took it.',
    coat: '#20504e', skin: '#a96f45', hair: '#0f0f12', hat: '#123332' },
  { id: 3, name: 'Kapten Sari "Squall" Mahesa', ship: 'Badai Kecil',
    demand: 'prize, in a storm front', runFuelKg: 16, runHullRisk: 30,
    radio: 'The storm reads your manifest too.',
    coat: '#274b73', skin: '#d9a06b', hair: '#241016', hat: '#16283d' },
  { id: 4, name: 'Kapten Raka "Harbour Tax" Pradana', ship: 'Bea Cukai',
    demand: '40% of prize value in cr', runFuelKg: 15, runHullRisk: 26,
    radio: 'Every manifest pays harbour tax.',
    coat: '#6b4a1d', skin: '#b57e52', hair: '#171310', hat: '#3d2c10' },
  { id: 5, name: 'Kapten Dewi "Garuda Hunter" Anggraini', ship: 'Pemburu Garuda',
    demand: 'prize + 1 parcel', runFuelKg: 18, runHullRisk: 35,
    radio: "I don't chase ships. I chase manifests.",
    coat: '#8c2321', skin: '#cf9464', hair: '#120a10', hat: '#4a1214' },
];

export const REFITS = [
  { id: 'storm-rigging', name: 'Storm Rigging', effect: 'hull risk -10% on every RUN' },
  { id: 'manifest-decoy', name: 'Manifest Decoy', effect: 'a captain reads a false parcel once' },
  { id: 'tailwind-sails', name: 'Tailwind Sails', effect: '+12kt cruise, fuel burn -15%' },
];

export const TURNAROUND = [
  { id: 'refuel', name: 'REFUEL', stormMinutes: 9, effect: '+40kg fuel' },
  { id: 'repair', name: 'REPAIR', stormMinutes: 11, effect: 'hull +35%, worst part first' },
  { id: 'refit', name: 'REFIT', stormMinutes: 5, effect: 'fit 1 of 3 refits' },
];

export const GOALS = [
  'deliver 8/8 parcels', 'prize delivered', 'hull above 60%',
  'fuel reserve 10kg', 'no surrender', 'beat storm clock',
];

export function parcelValue(sortieId, index) {
  const base = 120 + (sortieId - 1) * 60;
  return index === 7 ? base * 3 : base;
}

export function sortieValue(sortieId) {
  let total = 0;
  for (let i = 0; i < 8; i++) total += parcelValue(sortieId, i);
  return total;
}

export function catalogTotalCr() {
  return SORTIES.reduce((sum, s) => sum + sortieValue(s.id), 0);
}

export function parcelCount() {
  return SORTIES.reduce((sum, s) => sum + s.parcels.length, 0);
}

export function captainById(id) {
  return CAPTAINS.find((c) => c.id === id) || null;
}
