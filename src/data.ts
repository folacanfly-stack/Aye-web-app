// All venues, prices and ratings below are fictional prototype content.

export const img = (k: string) => `img/${k}.jpg`;

export type VenueType = 'Restaurant' | 'Café' | 'Lounge' | 'Photography studio' | 'Event space';

export const VENUE_TYPES: { type: VenueType; plural: string; img: string; note: string }[] = [
  { type: 'Restaurant', plural: 'Restaurants', img: 'osan', note: 'Dinners, celebrations and long shared tables' },
  { type: 'Café', plural: 'Cafés', img: 'oka', note: 'Easy daytime spots for catch-ups and small gatherings' },
  { type: 'Lounge', plural: 'Lounges', img: 'bluenote', note: 'Drinks, music and late evenings' },
  { type: 'Photography studio', plural: 'Photography studios', img: 'plain', note: 'Controlled light and clean backdrops for shoots' },
  { type: 'Event space', plural: 'Event spaces', img: 'adire', note: 'Room for parties, launches and receptions' },
];

export const AESTHETICS: { name: string; img: string; note: string; tags: string[]; primary?: boolean }[] = [
  { name: 'Warm minimal', img: 'still', note: 'Soft light, pale wood, quiet rooms', tags: ['Calm', 'Neutral tones'], primary: true },
  { name: 'Colourful & eclectic', img: 'oba', note: 'Pattern, colour and a bit of theatre', tags: ['Lively', 'Bold colour'], primary: true },
  { name: 'Moody luxe', img: 'velvet', note: 'Velvet, low light, deep colour', tags: ['Intimate', 'Jewel tones'], primary: true },
  { name: 'Garden & outdoor', img: 'palmgrove', note: 'Palms, terraces and open air', tags: ['Open air', 'Daytime'], primary: true },
  { name: 'Industrial loft', img: 'crate', note: 'Concrete, steel and exposed ceilings', tags: ['Spacious', 'Raw finishes'] },
  { name: 'Bright & airy', img: 'harbour', note: 'Big windows and daylight', tags: ['Daylight', 'Light tones'] },
  { name: 'Candlelit', img: 'lindo', note: 'Low tables and a warm glow', tags: ['Romantic', 'Evenings'] },
  { name: 'Rooftop views', img: 'hero', note: 'Skyline seats at golden hour', tags: ['Skyline', 'Sunset'] },
];

export const PALETTES: { name: string; swatch: string[] }[] = [
  { name: 'Earthy neutrals', swatch: ['#C8B59A', '#8C6E50', '#E8E1D4'] },
  { name: 'Deep jewel tones', swatch: ['#1F4D44', '#5A1F3A', '#24306B'] },
  { name: 'Bright & bold', swatch: ['#E0A21B', '#C9362B', '#1E8A6E'] },
  { name: 'Lush greens', swatch: ['#2F5D3A', '#7FA35B', '#D9E2C8'] },
  { name: 'Monochrome', swatch: ['#1C1C1C', '#8A8A8A', '#E9E9E9'] },
];

export const OCCASIONS = ['Birthday', 'Anniversary', 'Date night', 'Brunch', 'Work dinner', 'Proposal', 'Photoshoot', 'Baby shower', 'Wedding', 'Catch-up'];
export const ATMOSPHERES = ['Cosy', 'Lively', 'Intimate', 'Relaxed', 'Romantic', 'Upscale'];
export const FACILITIES = ['Private room', 'Outdoor seating', 'Parking', 'Live music', 'Step-free access', 'Power backup', 'Wi-Fi', 'Natural light', 'Changing room', 'Cake service'];
export const AREAS = ['Lekki', 'Victoria Island', 'Ikoyi', 'Gbagada', 'Yaba', 'Surulere', 'Ikeja'];
export const AVAILABILITY = ['Tonight', 'This weekend', 'Next week'];
export type Place = { label: string; group: 'Lagos' | 'Neighbourhoods' | 'Cities'; keys: string[] };
const KEYS: Record<string, string[]> = { 'Lekki': ['lekki phase 1', 'phase 1', 'ajah'], 'Victoria Island': ['vi', 'v.i', 'island', 'vic island'], 'Ikoyi': ['banana island', 'old ikoyi'] };
export const PLACES_LIST: Place[] = [
  { label: 'Lagos, Nigeria', group: 'Lagos', keys: ['all of lagos', 'lagos state'] },
  ...AREAS.map((a): Place => ({ label: `${a}, Lagos`, group: 'Neighbourhoods', keys: KEYS[a] ?? [] })),
  ...['Abuja, Nigeria', 'Port Harcourt, Nigeria', 'Ibadan, Nigeria', 'Accra, Ghana'].map((c): Place => ({ label: c, group: 'Cities', keys: [] })),
];
export const CITIES = PLACES_LIST.map((p) => p.label);

export type Venue = {
  id: string;
  name: string;
  type: VenueType;
  area: string;
  distanceKm: number;
  priceMin: number;
  priceMax: number;
  rating: number;
  aesthetics: string[];
  palette: string[];
  atmosphere: string[];
  occasions: string[];
  facilities: string[];
  availability: string[];
  img: string;
  line: string;
};

const v = (o: Venue) => o;

export const VENUES: Venue[] = [
  v({ id: 'itan', name: 'Ìtàn Supper Room', type: 'Restaurant', area: 'Ikoyi', distanceKm: 4, priceMin: 22000, priceMax: 32000, rating: 4.8,
    aesthetics: ['Moody luxe', 'Candlelit'], palette: ['Deep jewel tones'], atmosphere: ['Cosy', 'Intimate', 'Romantic'],
    occasions: ['Birthday', 'Anniversary', 'Date night', 'Proposal'], facilities: ['Private room', 'Power backup', 'Cake service', 'Parking'],
    availability: ['Tonight', 'This weekend', 'Next week'], img: 'supper', line: 'Long shared tables and a twelve-seat private room' }),
  v({ id: 'osan', name: 'Ọ̀sán Kitchen & Bar', type: 'Restaurant', area: 'Victoria Island', distanceKm: 6, priceMin: 18000, priceMax: 26000, rating: 4.6,
    aesthetics: ['Warm minimal', 'Candlelit'], palette: ['Earthy neutrals'], atmosphere: ['Cosy', 'Relaxed'],
    occasions: ['Birthday', 'Date night', 'Catch-up', 'Work dinner'], facilities: ['Power backup', 'Wi-Fi', 'Cake service', 'Step-free access'],
    availability: ['Tonight', 'This weekend'], img: 'osan', line: 'Wood-panelled bar, grilled small plates' }),
  v({ id: 'adire', name: 'Àdìrẹ House', type: 'Restaurant', area: 'Ikoyi', distanceKm: 3, priceMin: 20000, priceMax: 30000, rating: 4.7,
    aesthetics: ['Colourful & eclectic'], palette: ['Bright & bold', 'Earthy neutrals'], atmosphere: ['Cosy', 'Lively'],
    occasions: ['Birthday', 'Anniversary', 'Baby shower', 'Catch-up'], facilities: ['Private room', 'Live music', 'Cake service', 'Parking', 'Power backup'],
    availability: ['This weekend', 'Next week'], img: 'adire', line: 'Vaulted timber hall with flowers on every table' }),
  v({ id: 'kinfolk', name: 'Kinfolk & Fig', type: 'Restaurant', area: 'Lekki', distanceKm: 11, priceMin: 19000, priceMax: 27000, rating: 4.5,
    aesthetics: ['Warm minimal', 'Bright & airy', 'Garden & outdoor'], palette: ['Earthy neutrals', 'Lush greens'], atmosphere: ['Cosy', 'Relaxed'],
    occasions: ['Birthday', 'Brunch', 'Catch-up', 'Baby shower'], facilities: ['Natural light', 'Outdoor seating', 'Step-free access', 'Wi-Fi', 'Power backup'],
    availability: ['Tonight', 'This weekend', 'Next week'], img: 'kinfolk', line: 'Garden-facing dining room, long lunches' }),
  v({ id: 'copper', name: 'The Copper Table', type: 'Restaurant', area: 'Yaba', distanceKm: 9, priceMin: 14000, priceMax: 22000, rating: 4.4,
    aesthetics: ['Industrial loft'], palette: ['Monochrome', 'Earthy neutrals'], atmosphere: ['Cosy', 'Lively'],
    occasions: ['Birthday', 'Catch-up', 'Work dinner'], facilities: ['Wi-Fi', 'Power backup', 'Live music'],
    availability: ['Tonight', 'This weekend'], img: 'copper', line: 'Converted warehouse, open kitchen' }),
  v({ id: 'ferry', name: 'Ferry Point Wine Room', type: 'Restaurant', area: 'Victoria Island', distanceKm: 7, priceMin: 21000, priceMax: 29000, rating: 4.3,
    aesthetics: ['Bright & airy'], palette: ['Monochrome'], atmosphere: ['Intimate', 'Cosy', 'Romantic'],
    occasions: ['Birthday', 'Date night', 'Anniversary'], facilities: ['Private room', 'Parking'],
    availability: ['Next week'], img: 'wine', line: 'Waterside tables for eight or fewer' }),
  v({ id: 'lindo', name: 'Lindo Dining Room', type: 'Restaurant', area: 'Ikoyi', distanceKm: 4, priceMin: 35000, priceMax: 48000, rating: 4.9,
    aesthetics: ['Candlelit', 'Moody luxe'], palette: ['Deep jewel tones'], atmosphere: ['Upscale', 'Romantic', 'Intimate'],
    occasions: ['Anniversary', 'Proposal', 'Date night', 'Birthday'], facilities: ['Private room', 'Parking', 'Cake service', 'Power backup'],
    availability: ['Next week'], img: 'lindo', line: 'Seven-course tasting menu, candlelit' }),
  v({ id: 'palmwine', name: 'Palmwine & Pepper', type: 'Restaurant', area: 'Surulere', distanceKm: 13, priceMin: 9000, priceMax: 16000, rating: 4.2,
    aesthetics: ['Industrial loft', 'Colourful & eclectic'], palette: ['Bright & bold'], atmosphere: ['Lively'],
    occasions: ['Birthday', 'Catch-up'], facilities: ['Live music', 'Outdoor seating'],
    availability: ['Tonight', 'This weekend'], img: 'palmwine', line: 'Loud, crowded and full of suya smoke' }),
  v({ id: 'harbour', name: 'Harbour Lane Brasserie', type: 'Restaurant', area: 'Victoria Island', distanceKm: 6, priceMin: 15000, priceMax: 24000, rating: 4.4,
    aesthetics: ['Bright & airy', 'Industrial loft'], palette: ['Monochrome'], atmosphere: ['Lively', 'Relaxed'],
    occasions: ['Brunch', 'Work dinner', 'Catch-up'], facilities: ['Wi-Fi', 'Step-free access', 'Natural light', 'Parking'],
    availability: ['Tonight', 'This weekend', 'Next week'], img: 'harbour', line: 'All-day brasserie with floor-to-ceiling windows' }),
  v({ id: 'marina', name: 'Marina Grill', type: 'Restaurant', area: 'Ikeja', distanceKm: 18, priceMin: 16000, priceMax: 24000, rating: 4.1,
    aesthetics: ['Bright & airy'], palette: ['Earthy neutrals'], atmosphere: ['Relaxed'],
    occasions: ['Work dinner', 'Catch-up'], facilities: ['Parking', 'Wi-Fi', 'Step-free access', 'Power backup'],
    availability: ['Tonight', 'This weekend'], img: 'marina', line: 'Quiet hotel dining room near the airport' }),

  v({ id: 'oka', name: 'Ọkà Bakehouse', type: 'Café', area: 'Ikoyi', distanceKm: 3, priceMin: 5000, priceMax: 9000, rating: 4.7,
    aesthetics: ['Industrial loft', 'Warm minimal'], palette: ['Earthy neutrals', 'Deep jewel tones'], atmosphere: ['Relaxed', 'Lively'],
    occasions: ['Brunch', 'Catch-up', 'Birthday'], facilities: ['Wi-Fi', 'Power backup', 'Cake service'],
    availability: ['Tonight', 'This weekend', 'Next week'], img: 'oka', line: 'Sourdough, pastries and a long teal counter' }),
  v({ id: 'shore', name: 'Shore Coffee', type: 'Café', area: 'Lekki', distanceKm: 12, priceMin: 4000, priceMax: 7000, rating: 4.4,
    aesthetics: ['Colourful & eclectic'], palette: ['Bright & bold'], atmosphere: ['Relaxed'],
    occasions: ['Catch-up', 'Brunch'], facilities: ['Wi-Fi', 'Power backup', 'Outdoor seating'],
    availability: ['Tonight', 'This weekend'], img: 'shore', line: 'Surf-shop café with good filter coffee' }),
  v({ id: 'crate', name: 'Crate Café', type: 'Café', area: 'Yaba', distanceKm: 9, priceMin: 3500, priceMax: 6000, rating: 4.3,
    aesthetics: ['Industrial loft'], palette: ['Monochrome', 'Earthy neutrals'], atmosphere: ['Relaxed', 'Cosy'],
    occasions: ['Catch-up'], facilities: ['Wi-Fi', 'Power backup'],
    availability: ['Tonight', 'This weekend', 'Next week'], img: 'crate', line: 'Booths and crates, popular with students' }),
  v({ id: 'still', name: 'Still Café', type: 'Café', area: 'Gbagada', distanceKm: 10, priceMin: 4000, priceMax: 6500, rating: 4.6,
    aesthetics: ['Warm minimal'], palette: ['Earthy neutrals'], atmosphere: ['Cosy', 'Relaxed', 'Intimate'],
    occasions: ['Catch-up', 'Date night'], facilities: ['Wi-Fi', 'Natural light'],
    availability: ['Tonight', 'This weekend'], img: 'still', line: 'Six tables and a very good flat white' }),

  v({ id: 'bluenote', name: 'Blue Note Lounge', type: 'Lounge', area: 'Victoria Island', distanceKm: 6, priceMin: 20000, priceMax: 35000, rating: 4.5,
    aesthetics: ['Moody luxe', 'Colourful & eclectic'], palette: ['Deep jewel tones'], atmosphere: ['Lively', 'Upscale'],
    occasions: ['Birthday', 'Catch-up'], facilities: ['Live music', 'Parking', 'Power backup'],
    availability: ['Tonight', 'This weekend'], img: 'bluenote', line: 'Jazz on Thursdays, velvet armchairs' }),
  v({ id: 'skyline', name: 'Eko Skyline Terrace', type: 'Lounge', area: 'Lekki', distanceKm: 10, priceMin: 18000, priceMax: 30000, rating: 4.6,
    aesthetics: ['Rooftop views', 'Garden & outdoor'], palette: ['Earthy neutrals'], atmosphere: ['Relaxed', 'Romantic'],
    occasions: ['Birthday', 'Date night', 'Proposal'], facilities: ['Outdoor seating', 'Parking', 'Power backup'],
    availability: ['Tonight', 'This weekend'], img: 'hero', line: 'Rooftop sofas facing the sunset' }),
  v({ id: 'velvet', name: 'The Velvet Room', type: 'Lounge', area: 'Ikoyi', distanceKm: 4, priceMin: 25000, priceMax: 40000, rating: 4.7,
    aesthetics: ['Moody luxe'], palette: ['Deep jewel tones', 'Lush greens'], atmosphere: ['Intimate', 'Upscale', 'Cosy'],
    occasions: ['Date night', 'Birthday', 'Anniversary'], facilities: ['Private room', 'Power backup'],
    availability: ['This weekend', 'Next week'], img: 'velvet', line: 'Green velvet booths, cocktails only' }),

  v({ id: 'plain', name: 'Plain Studio', type: 'Photography studio', area: 'Yaba', distanceKm: 9, priceMin: 30000, priceMax: 60000, rating: 4.6,
    aesthetics: ['Colourful & eclectic', 'Bright & airy'], palette: ['Bright & bold'], atmosphere: ['Relaxed'],
    occasions: ['Photoshoot', 'Birthday'], facilities: ['Changing room', 'Power backup', 'Wi-Fi'],
    availability: ['Tonight', 'This weekend', 'Next week'], img: 'plain', line: 'Paper backdrops in 40 colours, hourly hire' }),
  v({ id: 'halo', name: 'Halo Studio', type: 'Photography studio', area: 'Lekki', distanceKm: 11, priceMin: 45000, priceMax: 90000, rating: 4.8,
    aesthetics: ['Moody luxe'], palette: ['Monochrome', 'Bright & bold'], atmosphere: ['Intimate'],
    occasions: ['Photoshoot', 'Anniversary', 'Proposal'], facilities: ['Changing room', 'Power backup', 'Parking'],
    availability: ['This weekend', 'Next week'], img: 'halo', line: 'Blackout studio with a ring of light' }),
  v({ id: 'daylight', name: 'Daylight Room', type: 'Photography studio', area: 'Gbagada', distanceKm: 10, priceMin: 25000, priceMax: 45000, rating: 4.5,
    aesthetics: ['Warm minimal', 'Bright & airy'], palette: ['Earthy neutrals'], atmosphere: ['Relaxed'],
    occasions: ['Photoshoot', 'Baby shower'], facilities: ['Natural light', 'Changing room', 'Wi-Fi'],
    availability: ['Tonight', 'This weekend', 'Next week'], img: 'daylight', line: 'North-facing windows and oak floors' }),

  v({ id: 'atrium', name: 'The Atrium', type: 'Event space', area: 'Victoria Island', distanceKm: 6, priceMin: 25000, priceMax: 45000, rating: 4.4,
    aesthetics: ['Bright & airy', 'Colourful & eclectic'], palette: ['Deep jewel tones'], atmosphere: ['Upscale', 'Lively'],
    occasions: ['Wedding', 'Birthday', 'Baby shower', 'Work dinner'], facilities: ['Parking', 'Power backup', 'Step-free access', 'Private room'],
    availability: ['Next week'], img: 'atrium', line: 'Glass-roofed hall for up to 200 guests' }),
  v({ id: 'lagoon', name: 'Lagoon House', type: 'Event space', area: 'Lekki', distanceKm: 14, priceMin: 30000, priceMax: 55000, rating: 4.7,
    aesthetics: ['Garden & outdoor'], palette: ['Earthy neutrals', 'Lush greens'], atmosphere: ['Relaxed', 'Romantic'],
    occasions: ['Wedding', 'Birthday', 'Proposal'], facilities: ['Outdoor seating', 'Parking', 'Power backup'],
    availability: ['This weekend', 'Next week'], img: 'lagoon', line: 'Timber pool house on the lagoon' }),
  v({ id: 'palmgrove', name: 'Palm Grove Gardens', type: 'Event space', area: 'Ikeja', distanceKm: 18, priceMin: 15000, priceMax: 30000, rating: 4.3,
    aesthetics: ['Garden & outdoor'], palette: ['Lush greens'], atmosphere: ['Relaxed', 'Lively'],
    occasions: ['Wedding', 'Baby shower', 'Birthday'], facilities: ['Outdoor seating', 'Parking', 'Step-free access', 'Power backup'],
    availability: ['Tonight', 'This weekend', 'Next week'], img: 'palmgrove', line: 'Lawns and a pool under the palms' }),
  v({ id: 'oba', name: 'Ilé Ọba Hall', type: 'Event space', area: 'Surulere', distanceKm: 13, priceMin: 20000, priceMax: 40000, rating: 4.5,
    aesthetics: ['Colourful & eclectic'], palette: ['Bright & bold', 'Earthy neutrals'], atmosphere: ['Lively', 'Upscale'],
    occasions: ['Wedding', 'Birthday', 'Anniversary'], facilities: ['Private room', 'Parking', 'Live music', 'Power backup'],
    availability: ['This weekend', 'Next week'], img: 'oba', line: 'Carved timber hall with a central courtyard' }),
];

export const naira = (n: number) => '₦' + n.toLocaleString('en-NG');
export const nairaK = (n: number) => (n >= 1000 ? `₦${Math.round(n / 1000)}k` : naira(n));
