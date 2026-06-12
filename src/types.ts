export type CafeStatus = 'available' | 'moderate' | 'busy';
export type NoiseLevel = 'low' | 'medium' | 'high';
export type AppView = 'map' | 'list' | 'favorites' | 'login' | 'signup' | 'feed' | 'ai';

export interface User {
  email: string;
  name: string;
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface MenuItem {
  name: string;
  price: number;
  isRecommended: boolean;
}

export interface SeatingZone {
  id: string;
  name: string;
  occupancy: 'low' | 'medium' | 'high';
  hasOutlet: boolean;
  capacity?: number;
}

export interface StudyMate {
  id: string;
  userName: string;
  cafeName: string;
  statusMessage: string;
  timestamp: string;
}

export interface Seat {
  id: string;
  name: string;
  x: number; // grid position or % (e.g. 10 - 90)
  y: number; // grid position or % (e.g. 10 - 90)
  hasOutlet: boolean;
  isOccupied: boolean;
  type: 'window' | 'large_table' | 'standard' | 'sofa';
}

export type AtmosphereCategory = 'focus' | 'quiet' | 'work' | 'conversation' | 'aesthetic';
export type WifiQuality = 'excellent' | 'good' | 'fair';

export interface Cafe {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  status: CafeStatus;
  noiseLevel: NoiseLevel;
  hasOutlet: boolean;
  stayFriendly: boolean;
  imageUrl: string;
  prediction: string;
  reviews: Review[];
  menu: MenuItem[];
  seatingZones: SeatingZone[];
  // MVP Features:
  studyScore: number; // 0 - 100
  crowdOccupancy: number; // 0 - 100%
  hourlyCrowdPrediction: number[]; // crowd occupancy percentage by hour (e.g. from 9:00 to 22:00, length 14)
  atmosphereCategory: AtmosphereCategory;
  has24Hours: boolean;
  hasWindowSeats: boolean;
  hasLargeTables: boolean;
  wifiQualityRating: WifiQuality;
  seats: Seat[];
  seatComfortRating: number; // 1 - 5
  lightingRating: number; // 1 - 5
  description?: string;
  galleryUrls?: string[];
}

export interface FilterState {
  noiseLevel: NoiseLevel | 'all';
  hasOutlet: boolean;
  stayFriendly: boolean;
  has24Hours: boolean;
  hasWindowSeats: boolean;
  hasLargeTables: boolean;
  wifiQuality: 'all' | 'excellent' | 'good';
  minStudyScore: number;
  atmosphere: 'all' | AtmosphereCategory;
}
