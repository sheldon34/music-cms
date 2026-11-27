import type { SanityImageSource } from '@sanity/image-url';
import { getSanityClient, urlFor } from '../sanity/client';
import { isSanityConfigured } from '../sanity/env';
import {
  EVENTS_QUERY,
  MERCHANDISE_QUERY,
  PUBLIC_SITE_DATA_QUERY,
  SITE_SETTINGS_QUERY,
  TRACKS_QUERY,
} from '../sanity/queries';
import {
  DEFAULT_SITE_SETTINGS,
  EventStatus,
  EventsDto,
  MOCK_EVENTS,
  MOCK_MERCH,
  MOCK_TRACKS,
  MerchandiseDto,
  SiteSettings,
  TrackDto,
  TrackSource,
} from '../types';
import { normalizeDateToIsoYmd } from '../utils/date';

interface SanitySiteSettingsDoc {
  siteTitle?: string;
  siteDescription?: string;
  artistName?: string;
  managementLabel?: string;
  bio?: string;
  profileImage?: SanityImageSource;
  heroTitle?: string;
  heroSubtitle?: string;
  heroVideoUrl?: string;
  heroVideoFileUrl?: string;
  heroPosterImage?: SanityImageSource;
  heroPosterUrl?: string;
  listenNowLabel?: string;
  tourDatesLabel?: string;
  musicHeadingPrimary?: string;
  musicHeadingAccent?: string;
  tourHeadingPrimary?: string;
  tourHeadingAccent?: string;
  merchHeadingPrimary?: string;
  merchHeadingAccent?: string;
  whatsappNumber?: string;
  bookingEmail?: string;
  bookingPhone?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  spotifyUrl?: string;
  copyrightName?: string;
}

interface SanityTrackDoc {
  _id: string;
  title?: string;
  artist?: string;
  type?: string;
  storageUrl?: string;
  mediaFileUrl?: string;
  videoId?: string;
  thumbnail?: SanityImageSource;
  thumbnailUrl?: string;
}

interface SanityEventDoc {
  _id: string;
  title?: string;
  venueName?: string;
  location?: string;
  startDate?: string;
  status?: string;
  ticketLink?: string;
  image?: SanityImageSource;
  imageUrl?: string;
  locationLongitude?: number;
  locationLatitude?: number;
}

interface SanityMerchandiseDoc {
  _id: string;
  merchandiseName?: string;
  merchandisePrice?: string;
  image?: SanityImageSource;
  merchandiseImg?: string;
  merchandiseDetail?: string;
}

interface PublicSiteQueryResponse {
  settings: SanitySiteSettingsDoc | null;
  tracks: SanityTrackDoc[];
  events: SanityEventDoc[];
  merchandise: SanityMerchandiseDoc[];
}

export interface PublicSiteDataResult {
  settings: SiteSettings;
  tracks: TrackDto[];
  events: EventsDto[];
  merchandise: MerchandiseDto[];
  source: 'sanity' | 'fallback';
  error?: string;
}

const pickNonEmpty = (value: string | undefined | null, fallback: string): string => {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  return trimmed.length > 0 ? trimmed : fallback;
};

const resolveImage = (
  sanityImage: SanityImageSource | undefined | null,
  fallbackUrl?: string | null
): string => {
  const built = urlFor(sanityImage);
  if (built) return built;
  return typeof fallbackUrl === 'string' ? fallbackUrl.trim() : '';
};

const normalizeTrackSource = (raw: string | undefined): TrackSource => {
  const upper = String(raw || '').trim().toUpperCase();
  if (upper === TrackSource.SPOTIFY) return TrackSource.SPOTIFY;
  if (upper === TrackSource.MP3) return TrackSource.MP3;
  return TrackSource.YOUTUBE;
};

const normalizeEventStatus = (raw: string | undefined): EventStatus => {
  const upper = String(raw || '').trim().toUpperCase();
  if (upper === EventStatus.SOLD_OUT) return EventStatus.SOLD_OUT;
  if (upper === EventStatus.CANCELLED) return EventStatus.CANCELLED;
  if (upper === EventStatus.PAST) return EventStatus.PAST;
  return EventStatus.UPCOMING;
};

export const mapSanitySettings = (doc: SanitySiteSettingsDoc | null | undefined): SiteSettings => {
  if (!doc) return DEFAULT_SITE_SETTINGS;

  const posterFromSanity = resolveImage(doc.heroPosterImage, doc.heroPosterUrl);
  const profileImageUrl = resolveImage(doc.profileImage);

  return {
    siteTitle: pickNonEmpty(doc.siteTitle, DEFAULT_SITE_SETTINGS.siteTitle),
    siteDescription: pickNonEmpty(doc.siteDescription, DEFAULT_SITE_SETTINGS.siteDescription),
    artistName: pickNonEmpty(doc.artistName, DEFAULT_SITE_SETTINGS.artistName),
    managementLabel: pickNonEmpty(doc.managementLabel, DEFAULT_SITE_SETTINGS.managementLabel),
    bio: pickNonEmpty(doc.bio, DEFAULT_SITE_SETTINGS.bio),
    profileImageUrl: profileImageUrl || undefined,
    heroTitle: pickNonEmpty(doc.heroTitle, DEFAULT_SITE_SETTINGS.heroTitle),
    heroSubtitle: pickNonEmpty(doc.heroSubtitle, DEFAULT_SITE_SETTINGS.heroSubtitle),
    heroVideoUrl: pickNonEmpty(
      doc.heroVideoFileUrl || doc.heroVideoUrl,
      DEFAULT_SITE_SETTINGS.heroVideoUrl
    ),
    heroPosterUrl: pickNonEmpty(posterFromSanity, DEFAULT_SITE_SETTINGS.heroPosterUrl),
    listenNowLabel: pickNonEmpty(doc.listenNowLabel, DEFAULT_SITE_SETTINGS.listenNowLabel),
    tourDatesLabel: pickNonEmpty(doc.tourDatesLabel, DEFAULT_SITE_SETTINGS.tourDatesLabel),
    musicHeadingPrimary: pickNonEmpty(
      doc.musicHeadingPrimary,
      DEFAULT_SITE_SETTINGS.musicHeadingPrimary
    ),
    musicHeadingAccent: pickNonEmpty(
      doc.musicHeadingAccent,
      DEFAULT_SITE_SETTINGS.musicHeadingAccent
    ),
    tourHeadingPrimary: pickNonEmpty(
      doc.tourHeadingPrimary,
      DEFAULT_SITE_SETTINGS.tourHeadingPrimary
    ),
    tourHeadingAccent: pickNonEmpty(
      doc.tourHeadingAccent,
      DEFAULT_SITE_SETTINGS.tourHeadingAccent
    ),
    merchHeadingPrimary: pickNonEmpty(
      doc.merchHeadingPrimary,
      DEFAULT_SITE_SETTINGS.merchHeadingPrimary
    ),
    merchHeadingAccent: pickNonEmpty(
      doc.merchHeadingAccent,
      DEFAULT_SITE_SETTINGS.merchHeadingAccent
    ),
    whatsappNumber: pickNonEmpty(doc.whatsappNumber, DEFAULT_SITE_SETTINGS.whatsappNumber),
    bookingEmail: pickNonEmpty(doc.bookingEmail, DEFAULT_SITE_SETTINGS.bookingEmail),
    bookingPhone: pickNonEmpty(doc.bookingPhone, DEFAULT_SITE_SETTINGS.bookingPhone),
    instagramUrl: pickNonEmpty(doc.instagramUrl, DEFAULT_SITE_SETTINGS.instagramUrl),
    youtubeUrl: pickNonEmpty(doc.youtubeUrl, DEFAULT_SITE_SETTINGS.youtubeUrl),
    spotifyUrl: pickNonEmpty(doc.spotifyUrl, DEFAULT_SITE_SETTINGS.spotifyUrl),
    copyrightName: pickNonEmpty(doc.copyrightName, DEFAULT_SITE_SETTINGS.copyrightName),
  };
};

export const mapSanityTrack = (doc: SanityTrackDoc): TrackDto => ({
  id: doc._id,
  videoId: String(doc.videoId || doc._id),
  type: normalizeTrackSource(doc.type),
  storageUrl: String(doc.storageUrl || doc.mediaFileUrl || '').trim(),
  title: doc.title?.trim() || undefined,
  artist: doc.artist?.trim() || undefined,
  thumbnailUrl: resolveImage(doc.thumbnail, doc.thumbnailUrl) || undefined,
});

export const mapSanityEvent = (doc: SanityEventDoc): EventsDto => ({
  id: doc._id,
  title: String(doc.title || 'Untitled Event'),
  venueName: String(doc.venueName || ''),
  location: String(doc.location || ''),
  startDate: normalizeDateToIsoYmd(String(doc.startDate || '')),
  ticketLink: String(doc.ticketLink || ''),
  imageUrl: resolveImage(doc.image, doc.imageUrl),
  locationLongitude: typeof doc.locationLongitude === 'number' ? doc.locationLongitude : undefined,
  locationLatitude: typeof doc.locationLatitude === 'number' ? doc.locationLatitude : undefined,
  status: normalizeEventStatus(doc.status),
});

export const mapSanityMerchandise = (doc: SanityMerchandiseDoc): MerchandiseDto => ({
  merchandiseId: doc._id,
  merchandiseName: String(doc.merchandiseName || 'Merch Item'),
  merchandisePrice: String(doc.merchandisePrice || ''),
  merchandiseImg: resolveImage(doc.image, doc.merchandiseImg),
  merchandiseDetail: String(doc.merchandiseDetail || ''),
});

export const fetchSiteSettings = async (): Promise<SiteSettings> => {
  const client = getSanityClient();
  if (!client) return DEFAULT_SITE_SETTINGS;
  const doc = await client.fetch<SanitySiteSettingsDoc | null>(SITE_SETTINGS_QUERY);
  return mapSanitySettings(doc);
};

export const fetchTracks = async (): Promise<TrackDto[]> => {
  const client = getSanityClient();
  if (!client) return MOCK_TRACKS;
  const docs = await client.fetch<SanityTrackDoc[]>(TRACKS_QUERY);
  return (docs || []).map(mapSanityTrack);
};

export const fetchEvents = async (): Promise<EventsDto[]> => {
  const client = getSanityClient();
  if (!client) return MOCK_EVENTS;
  const docs = await client.fetch<SanityEventDoc[]>(EVENTS_QUERY);
  return (docs || []).map(mapSanityEvent);
};

export const fetchMerchandise = async (): Promise<MerchandiseDto[]> => {
  const client = getSanityClient();
  if (!client) return MOCK_MERCH;
  const docs = await client.fetch<SanityMerchandiseDoc[]>(MERCHANDISE_QUERY);
  return (docs || []).map(mapSanityMerchandise);
};

export const fetchPublicSiteData = async (): Promise<PublicSiteDataResult> => {
  if (!isSanityConfigured()) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      tracks: MOCK_TRACKS,
      events: MOCK_EVENTS,
      merchandise: MOCK_MERCH,
      source: 'fallback',
    };
  }

  const client = getSanityClient();
  if (!client) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      tracks: MOCK_TRACKS,
      events: MOCK_EVENTS,
      merchandise: MOCK_MERCH,
      source: 'fallback',
    };
  }

  try {
    const response = await client.fetch<PublicSiteQueryResponse>(PUBLIC_SITE_DATA_QUERY);

    return {
      settings: mapSanitySettings(response?.settings),
      tracks: Array.isArray(response?.tracks) ? response.tracks.map(mapSanityTrack) : [],
      events: Array.isArray(response?.events) ? response.events.map(mapSanityEvent) : [],
      merchandise: Array.isArray(response?.merchandise)
        ? response.merchandise.map(mapSanityMerchandise)
        : [],
      source: 'sanity',
    };
  } catch (err) {
    console.error('Failed to load content from Sanity CMS:', err);
    return {
      settings: DEFAULT_SITE_SETTINGS,
      tracks: [],
      events: [],
      merchandise: [],
      source: 'sanity',
      error: 'Unable to load latest content from CMS. Please try again shortly.',
    };
  }
};
