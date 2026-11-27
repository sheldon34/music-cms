export enum TrackSource {
  YOUTUBE = 'YOUTUBE',
  SPOTIFY = 'SPOTIFY',
  MP3 = 'MP3',
}

export enum EventStatus {
  UPCOMING = 'UPCOMING',
  SOLD_OUT = 'SOLD_OUT',
  CANCELLED = 'CANCELLED',
  PAST = 'PAST',
}

export interface TrackDto {
  id: string;
  videoId: string;
  type: TrackSource;
  storageUrl: string;
  title?: string;
  artist?: string;
  thumbnailUrl?: string;
}

export interface EventsDto {
  id: string;
  title: string;
  venueName: string;
  location: string;
  startDate: string; // ISO Date string (YYYY-MM-DD)
  ticketLink: string;
  imageUrl: string;
  locationLongitude?: number;
  locationLatitude?: number;
  status: EventStatus;
}

export interface MerchandiseDto {
  merchandiseId: string;
  merchandiseName: string;
  merchandisePrice: string;
  merchandiseImg: string;
  merchandiseDetail: string;
}

export interface SiteSettings {
  siteTitle: string;
  siteDescription: string;
  artistName: string;
  managementLabel: string;
  bio: string;
  profileImageUrl?: string;
  heroTitle: string;
  heroSubtitle: string;
  heroVideoUrl: string;
  heroPosterUrl: string;
  listenNowLabel: string;
  tourDatesLabel: string;
  musicHeadingPrimary: string;
  musicHeadingAccent: string;
  tourHeadingPrimary: string;
  tourHeadingAccent: string;
  merchHeadingPrimary: string;
  merchHeadingAccent: string;
  whatsappNumber: string;
  bookingEmail: string;
  bookingPhone: string;
  instagramUrl: string;
  youtubeUrl: string;
  spotifyUrl: string;
  copyrightName: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteTitle: 'DJ PimPim | Official Site',
  siteDescription: 'Official website for DJ PimPim featuring tour dates, music, and merchandise.',
  artistName: 'DJ PIMPIM',
  managementLabel: 'Global Management',
  bio: '',
  heroTitle: 'DJ PIMPIM',
  heroSubtitle: 'World Tour',
  heroVideoUrl: 'https://videos.pexels.com/video-files/2022395/2022395-hd_1920_1080_30fps.mp4',
  heroPosterUrl: 'https://images.unsplash.com/photo-1571266028243-371695063ad6?q=80&w=2070&auto=format&fit=crop',
  listenNowLabel: 'Listen Now',
  tourDatesLabel: 'Tour Dates',
  musicHeadingPrimary: 'LATEST',
  musicHeadingAccent: 'RELEASES',
  tourHeadingPrimary: 'TOUR',
  tourHeadingAccent: 'DATES',
  merchHeadingPrimary: 'OFFICIAL',
  merchHeadingAccent: 'MERCH',
  whatsappNumber: '254700000000',
  bookingEmail: '',
  bookingPhone: '',
  instagramUrl: '',
  youtubeUrl: '',
  spotifyUrl: '',
  copyrightName: 'DJ PimPim',
};

// --- FALLBACK DATA (used only when Sanity is not yet configured) ---

export const MOCK_TRACKS: TrackDto[] = [
  {
    id: 'mock-track-1',
    videoId: '1',
    type: TrackSource.YOUTUBE,
    storageUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    title: 'Summer Vibes',
    artist: 'DJ PimPim',
  },
  {
    id: 'mock-track-2',
    videoId: '2',
    type: TrackSource.SPOTIFY,
    storageUrl: 'https://open.spotify.com/embed/track/2UP4F72p7bC51D2L7c5Yg5',
    title: 'Night Shift',
    artist: 'DJ PimPim',
  },
];

export const MOCK_EVENTS: EventsDto[] = [
  {
    id: 'mock-event-1',
    title: 'Ultra Music Festival',
    venueName: 'Bayfront Park',
    location: 'Miami, FL',
    startDate: '2024-03-24',
    ticketLink: 'https://ultramusicfestival.com',
    imageUrl: 'https://picsum.photos/800/600',
    status: EventStatus.UPCOMING,
  },
  {
    id: 'mock-event-2',
    title: 'Tomorrowland',
    venueName: 'De Schorre',
    location: 'Boom, BE',
    startDate: '2024-07-19',
    ticketLink: 'https://www.tomorrowland.com',
    imageUrl: 'https://picsum.photos/800/601',
    status: EventStatus.SOLD_OUT,
  },
];

export const MOCK_MERCH: MerchandiseDto[] = [
  {
    merchandiseId: 'mock-merch-1',
    merchandiseName: 'PimPim Logo Tee',
    merchandisePrice: 'Ksh 3,500',
    merchandiseImg: 'https://picsum.photos/400/400',
    merchandiseDetail: '100% Cotton, Black',
  },
  {
    merchandiseId: 'mock-merch-2',
    merchandiseName: 'Snapback Cap',
    merchandisePrice: 'Ksh 2,500',
    merchandiseImg: 'https://picsum.photos/400/401',
    merchandiseDetail: 'Adjustable size',
  },
];
