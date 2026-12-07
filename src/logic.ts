import { AESTHETICS, AREAS, ATMOSPHERES, FACILITIES, OCCASIONS, VENUES } from './data';
import type { VenueType, Venue } from './data';

export type PrefKey = 'type' | 'occasion' | 'location' | 'atmosphere' | 'budget' | 'aesthetic' | 'groupSize' | 'facilities' | 'when';

export type Prefs = Partial<{
  type: VenueType;
  occasion: string;
  location: string;
  atmosphere: string;
  budget: number;
  aesthetic: string[];
  groupSize: number;
  facilities: string[];
  when: string;
}>;

export const PREF_LABELS: Record<PrefKey, string> = {
  type: 'Venue type',
  occasion: 'Occasion',
  location: 'Location',
  atmosphere: 'Atmosphere',
  budget: 'Budget per person',
  aesthetic: 'Aesthetic',
  groupSize: 'Group size',
  facilities: 'Must have',
  when: 'When',
};
export const PREF_ORDER: PrefKey[] = ['type', 'occasion', 'location', 'atmosphere', 'budget', 'aesthetic', 'groupSize', 'facilities', 'when'];

export type Span = { start: number; end: number; key: PrefKey };

const TYPE_WORDS: [RegExp, VenueType][] = [
  [/\b(restaurants?|dinner spot|place to eat)\b/i, 'Restaurant'],
  [/\b(caf[eé]s?|coffee shops?|bakery)\b/i, 'Café'],
  [/\b(lounges?|cocktail bars?|bars?)\b/i, 'Lounge'],
  [/\b(photo(graphy)? studios?|studios?)\b/i, 'Photography studio'],
  [/\b(event spaces?|event venues?|halls?|venues? for (?:a |my )?(?:wedding|party))\b/i, 'Event space'],
];
const OCC_WORDS: [RegExp, string][] = [
  [/\bbirthday\b/i, 'Birthday'], [/\banniversary\b/i, 'Anniversary'], [/\bdate( night)?\b/i, 'Date night'],
  [/\bbrunch\b/i, 'Brunch'], [/\b(work|business|team) (dinner|lunch)\b/i, 'Work dinner'], [/\bpropos(al|e)\b/i, 'Proposal'],
  [/\b(photo ?shoot|shoot)\b/i, 'Photoshoot'], [/\bbaby shower\b/i, 'Baby shower'], [/\bwedding\b/i, 'Wedding'], [/\bcatch[- ]up\b/i, 'Catch-up'],
];
const ATMO_WORDS: [RegExp, string][] = [
  [/\bcos(y|ie)|coz(y|ie)\b/i, 'Cosy'], [/\b(lively|buzzy|fun)\b/i, 'Lively'], [/\b(intimate|quiet)\b/i, 'Intimate'],
  [/\b(relaxed|chill|laid[- ]back)\b/i, 'Relaxed'], [/\bromantic\b/i, 'Romantic'], [/\b(upscale|fancy|fine dining|classy)\b/i, 'Upscale'],
];
const AES_WORDS: [RegExp, string][] = [
  [/\bminimal(ist)?\b/i, 'Warm minimal'], [/\b(colourful|colorful|eclectic|vibrant)\b/i, 'Colourful & eclectic'],
  [/\b(moody|luxe|luxurious|dark)\b/i, 'Moody luxe'], [/\b(garden|outdoor|outside|al fresco)\b/i, 'Garden & outdoor'],
  [/\bindustrial\b/i, 'Industrial loft'], [/\b(bright|airy)\b/i, 'Bright & airy'], [/\bcandle(lit)?\b/i, 'Candlelit'], [/\brooftop\b/i, 'Rooftop views'],
];
const FAC_WORDS: [RegExp, string][] = [
  [/\bprivate (room|dining)\b/i, 'Private room'], [/\bparking\b/i, 'Parking'], [/\blive music\b/i, 'Live music'],
  [/\b(wheelchair|step[- ]free)\b/i, 'Step-free access'], [/\b(wifi|wi-fi)\b/i, 'Wi-Fi'], [/\bnatural light\b/i, 'Natural light'],
];
const WHEN_WORDS: [RegExp, string][] = [
  [/\btonight\b/i, 'Tonight'], [/\bthis weekend\b/i, 'This weekend'], [/\bnext week\b/i, 'Next week'],
];
const PLACES = ['Lekki Phase 1', 'VI', ...AREAS, 'Abuja', 'Port Harcourt', 'Ibadan', 'Accra', 'Lagos'];

export function parseQuery(q: string): { prefs: Prefs; spans: Span[] } {
  const prefs: Prefs = {};
  const spans: Span[] = [];
  const take = (re: RegExp, key: PrefKey) => {
    const m = re.exec(q);
    if (m && m.index !== undefined) spans.push({ start: m.index, end: m.index + m[0].length, key });
    return m;
  };
  for (const [re, t] of TYPE_WORDS) if (!prefs.type && take(re, 'type')) prefs.type = t;
  for (const [re, o] of OCC_WORDS) if (!prefs.occasion && take(re, 'occasion')) prefs.occasion = o;
  for (const [re, a] of ATMO_WORDS) if (!prefs.atmosphere && take(re, 'atmosphere')) prefs.atmosphere = a;
  for (const [re, a] of AES_WORDS) {
    if (take(re, 'aesthetic')) prefs.aesthetic = [...(prefs.aesthetic || []), a];
  }
  for (const [re, f] of FAC_WORDS) if (take(re, 'facilities')) prefs.facilities = [...(prefs.facilities || []), f];
  for (const [re, w] of WHEN_WORDS) if (!prefs.when && take(re, 'when')) prefs.when = w;
  for (const p of PLACES) {
    const re = new RegExp(`\\b${p.replace(/ /g, '\\s')}\\b`, 'i');
    if (take(re, 'location')) { prefs.location = p === 'VI' ? 'Victoria Island' : p === 'Lekki Phase 1' ? 'Lekki' : p; break; }
  }
  const money = take(/(₦|N|NGN\s?)?\s?(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?\s?k)\b(\s?(per person|a head|each|pp))?/i, 'budget');
  if (money) {
    const raw = money[2].replace(/,/g, '').trim();
    const n = /k$/i.test(raw) ? parseFloat(raw) * 1000 : parseInt(raw, 10);
    if (n >= 1000) prefs.budget = n; else spans.pop();
  }
  // also capture "budget of" lead-in for nicer highlighting
  const bud = spans.find((s) => s.key === 'budget');
  if (bud) {
    const lead = /(a |my )?budget of\s*$/i.exec(q.slice(0, bud.start));
    if (lead) bud.start -= lead[0].length;
  }
  const group = take(/\b(?:for|party of|group of)\s(\d{1,3})\b(?!\s?k)(\s(people|guests|of us))?/i, 'groupSize');
  if (group) prefs.groupSize = parseInt(group[1], 10);
  spans.sort((a, b) => a.start - b.start);
  // drop overlaps
  const clean: Span[] = [];
  for (const s of spans) if (!clean.length || s.start >= clean[clean.length - 1].end) clean.push(s);
  return { prefs, spans: clean };
}

export type Filters = {
  types: VenueType[];
  occasions: string[];
  areas: string[];
  city: string;
  maxDistance: number | null;
  budgetMax: number | null;
  aesthetics: string[];
  palettes: string[];
  atmospheres: string[];
  facilities: string[];
  minRating: number | null;
  availability: string | null;
  groupSize?: number;
};

export const emptyFilters = (): Filters => ({
  types: [], occasions: [], areas: [], city: 'Lagos', maxDistance: null, budgetMax: null, aesthetics: [], palettes: [],
  atmospheres: [], facilities: [], minRating: null, availability: null,
});

export function prefsToFilters(p: Prefs, cityFallback: string): Filters {
  const f = emptyFilters();
  if (p.type) f.types = [p.type];
  if (p.occasion) f.occasions = [p.occasion];
  const loc = p.location || cityFallback.split(',')[0];
  if (AREAS.includes(loc)) { f.areas = [loc]; f.city = 'Lagos'; } else f.city = loc;
  if (p.atmosphere) f.atmospheres = [p.atmosphere];
  if (p.budget) f.budgetMax = p.budget;
  if (p.aesthetic) f.aesthetics = [...p.aesthetic];
  if (p.facilities) f.facilities = [...p.facilities];
  if (p.when) f.availability = p.when;
  if (p.groupSize) f.groupSize = p.groupSize;
  return f;
}

const hit = (a: string[], b: string[]) => a.length === 0 || a.some((x) => b.includes(x));

export function matches(v: Venue, f: Filters) {
  if (f.city !== 'Lagos') return false;
  if (f.types.length && !f.types.includes(v.type)) return false;
  if (!hit(f.occasions, v.occasions)) return false;
  if (f.areas.length && !f.areas.includes(v.area)) return false;
  if (f.maxDistance && v.distanceKm > f.maxDistance) return false;
  if (f.budgetMax && v.priceMin > f.budgetMax) return false;
  if (!hit(f.aesthetics, v.aesthetics)) return false;
  if (!hit(f.palettes, v.palette)) return false;
  if (!hit(f.atmospheres, v.atmosphere)) return false;
  if (f.facilities.some((x) => !v.facilities.includes(x))) return false;
  if (f.minRating && v.rating < f.minRating) return false;
  if (f.availability && !v.availability.includes(f.availability)) return false;
  return true;
}

export function score(v: Venue, f: Filters) {
  let s = v.rating;
  if (f.budgetMax) s += v.priceMax <= f.budgetMax ? 1 : 0.4;
  s += f.atmospheres.filter((a) => v.atmosphere[0] === a).length * 0.6;
  s += f.aesthetics.filter((a) => v.aesthetics[0] === a).length * 0.5;
  s += f.facilities.length ? 0.2 : 0;
  return s;
}

export type SortKey = 'match' | 'rating' | 'priceLow' | 'priceHigh' | 'distance';
export const SORTS: { key: SortKey; label: string }[] = [
  { key: 'match', label: 'Best match' },
  { key: 'rating', label: 'Highest rated' },
  { key: 'priceLow', label: 'Price, low to high' },
  { key: 'priceHigh', label: 'Price, high to low' },
  { key: 'distance', label: 'Nearest first' },
];

export function results(f: Filters, sort: SortKey) {
  const list = VENUES.filter((v) => matches(v, f));
  const by: Record<SortKey, (a: Venue, b: Venue) => number> = {
    match: (a, b) => score(b, f) - score(a, f),
    rating: (a, b) => b.rating - a.rating,
    priceLow: (a, b) => a.priceMin - b.priceMin,
    priceHigh: (a, b) => b.priceMax - a.priceMax,
    distance: (a, b) => a.distanceKm - b.distanceKm,
  };
  return list.sort(by[sort]);
}

export function countActive(f: Filters) {
  return f.types.length + f.occasions.length + f.areas.length + (f.maxDistance ? 1 : 0) + (f.budgetMax ? 1 : 0) + f.aesthetics.length +
    f.palettes.length + f.atmospheres.length + f.facilities.length + (f.minRating ? 1 : 0) + (f.availability ? 1 : 0);
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const PLURAL: Record<VenueType, string> = { Restaurant: 'restaurants', 'Café': 'cafés', Lounge: 'lounges', 'Photography studio': 'photography studios', 'Event space': 'event spaces' };

// Readable title for the results page, e.g. "Cosy restaurants for a birthday in Lagos"
export function describe(f: Filters) {
  const atmo = f.atmospheres.length === 1 ? f.atmospheres[0] + ' ' : '';
  const kind = f.types.length === 1 ? PLURAL[f.types[0]] : 'venues';
  const aes = f.aesthetics.length ? ` with a ${f.aesthetics.map(lower).join(' or ')} feel` : '';
  const occ = f.occasions.length === 1 ? ` for ${/^[AEIOU]/i.test(f.occasions[0]) ? 'an' : 'a'} ${lower(f.occasions[0])}` : '';
  const where = f.areas.length === 1 ? f.areas[0] : f.city;
  const head = (atmo + kind).trim();
  return head.charAt(0).toUpperCase() + head.slice(1) + occ + aes + ' in ' + where;
}

export { AESTHETICS, ATMOSPHERES, FACILITIES, OCCASIONS };
