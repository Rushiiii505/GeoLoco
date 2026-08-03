export interface LatLng {
  lat: number;
  lng: number;
}

export interface RoundTarget {
  id: number;
  location: LatLng;
  panoId?: string;
  locationName?: string;
}

export interface UserGuess {
  location: LatLng;
  distanceMeters: number;
  score: number;
}

export interface RoundResult {
  roundNumber: number;
  target: LatLng;
  guess: LatLng;
  distanceMeters: number;
  score: number;
}

export type GameStatus = 'landing' | 'locating' | 'generating' | 'playing' | 'round_summary' | 'game_over';

export interface PresetLocation {
  id: string;
  name: string;
  subtitle: string;
  center: LatLng;
  radiusKm: number;
}

export const DEMO_PRESETS: PresetLocation[] = [
  {
    id: 'mit-wpu-pune',
    name: 'MIT-WPU / Kothrud, Pune',
    subtitle: 'Vibrant college hub & leafy streets',
    center: { lat: 18.5074, lng: 73.8158 },
    radiusKm: 3,
  },
  {
    id: 'parvati-pune',
    name: 'Parvati / Sarasbaug, Pune',
    subtitle: 'Historic hills & lively local markets',
    center: { lat: 18.4975, lng: 73.8504 },
    radiusKm: 2.5,
  },
  {
    id: 'katraj-pune',
    name: 'Katraj / Bibwewadi, Pune',
    subtitle: 'Lakeside roads & bustling bypasses',
    center: { lat: 18.4529, lng: 73.8647 },
    radiusKm: 3,
  },
  {
    id: 'central-pune',
    name: 'FC Road / Deccan, Pune',
    subtitle: 'Classic cafes & tree-lined avenues',
    center: { lat: 18.5186, lng: 73.8416 },
    radiusKm: 2,
  }
];
