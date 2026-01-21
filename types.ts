export enum TrackSource {
  YOUTUBE = 'YOUTUBE',
  SPOTIFY = 'SPOTIFY',
  MP3 = 'MP3'
}

export enum EventStatus {
  UPCOMING = 'UPCOMING',
  SOLD_OUT = 'SOLD_OUT',
  CANCELLED = 'CANCELLED',
  PAST = 'PAST'
}

export interface TrackDto {
  id: number;
  videoId: string;
  type: TrackSource;
  storageUrl: string;
  // UI helpers (optional in DTO but useful for UI)
  title?: string;
  artist?: string;
}

export interface EventsDto {
  id: number;
  title: string;
  venueName: string;
  location: string;
  startDate: string; // ISO Date string (LocalDate)
  ticketLink: string;
  imageUrl: string;
  LocationLongitude?: number; // Matches Java DTO
  LocationLatitude?: number;  // Matches Java DTO
  status: EventStatus;
}

export interface MerchandiseDto {
  merchandiseId: number; // Matches Java DTO
  merchandiseName: string;
  merchandisePrice: string;
  merchandiseImg: string;
  merchandiseDetail: string;
}

// --- MOCK DATA ---

export const MOCK_TRACKS: TrackDto[] = [
  { id: 1, videoId: '1', type: TrackSource.YOUTUBE, storageUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', title: 'Summer Vibes', artist: 'DJ PimPim' },
  { id: 2, videoId: '2', type: TrackSource.SPOTIFY, storageUrl: 'https://open.spotify.com/embed/track/2UP4F72p7bC51D2L7c5Yg5', title: 'Night Shift', artist: 'DJ PimPim' },
];

export const MOCK_EVENTS: EventsDto[] = [
  { id: 1, title: 'Ultra Music Festival', venueName: 'Bayfront Park', location: 'Miami, FL', startDate: '2024-03-24', ticketLink: 'https://ultramusicfestival.com', imageUrl: 'https://picsum.photos/800/600', status: EventStatus.UPCOMING },
  { id: 2, title: 'Tomorrowland', venueName: 'De Schorre', location: 'Boom, BE', startDate: '2024-07-19', ticketLink: 'https://www.tomorrowland.com', imageUrl: 'https://picsum.photos/800/601', status: EventStatus.SOLD_OUT },
];

export const MOCK_MERCH: MerchandiseDto[] = [
  { merchandiseId: 1, merchandiseName: 'PimPim Logo Tee', merchandisePrice: 'Ksh 3,500', merchandiseImg: 'https://picsum.photos/400/400', merchandiseDetail: '100% Cotton, Black' },
  { merchandiseId: 2, merchandiseName: 'Snapback Cap', merchandisePrice: 'Ksh 2,500', merchandiseImg: 'https://picsum.photos/400/401', merchandiseDetail: 'Adjustable size' },
];