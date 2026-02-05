export const getYouTubeId = (url: string): string | null => {
    if (!url) return null;

    // Accept raw YouTube video IDs as input (11 chars)
    const trimmed = String(url).trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

    // Accept raw IDs that have extra query-ish suffixes (common when backend stores "{id}&list=..." or "{id}?si=...")
    // Example: "Na6P_kLI2FE&list=OLAK5uy_..."
    const rawWithSuffix = trimmed.match(/^([a-zA-Z0-9_-]{11})(?:[?&].*)$/);
    if (rawWithSuffix?.[1]) return rawWithSuffix[1];

    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = trimmed.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
};

export const isVideo = (url: string): boolean => {
    if (!url) return false;
    // Check for YouTube
    if (getYouTubeId(url)) return true;
    // Check for common video extensions
    const videoExtensions = ['.mp4', '.mov', '.webm', '.ogg'];
    return videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
};

export const getThumbnailFromUrl = (url: string, fallbackId?: number | string): string => {
    if (!url) return `https://picsum.photos/seed/${fallbackId || 'default'}/500/500`;

    // YouTube
    const ytId = getYouTubeId(url);
    if (ytId) {
        // hqdefault is much more consistently available than maxresdefault
        return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
    }

    // Spotify
    if (url.includes('spotify')) {
        return `https://images.unsplash.com/photo-1614680376593-902f74cf0d41?q=80&w=1000&auto=format&fit=crop`;
    }

    // Direct Video File (try to generate a generic video placeholder)
    if (isVideo(url)) {
        return `https://images.unsplash.com/photo-1571266028243-371695063ad6?q=80&w=1080&auto=format&fit=crop`;
    }

    // Default Fallback (Audio)
    return `https://picsum.photos/seed/${fallbackId || 'default'}/500/500`;
};

export const normalizeYoutubeUrl = (url: string): string => {
    if (!url) return '';
    const id = getYouTubeId(url);
    if (id) {
        return `https://www.youtube.com/watch?v=${id}`;
    }
    return url;
};

export const isSpotifyUrl = (url: string): boolean => {
    if (!url) return false;
    return String(url).toLowerCase().includes('spotify');
};

export const toSpotifyEmbedUrl = (url: string): string => {
    if (!url) return '';
    const u = String(url);
    if (!isSpotifyUrl(u)) return u;

    // Already an embed URL
    if (u.includes('/embed/')) return u;

    // Convert common web URLs to embed URLs
    // - https://open.spotify.com/track/{id}
    // - https://open.spotify.com/album/{id}
    // - https://open.spotify.com/playlist/{id}
    // - https://open.spotify.com/episode/{id}
    // - https://open.spotify.com/show/{id}
    const match = u.match(/open\.spotify\.com\/(track|album|playlist|episode|show)\/(\w+)/i);
    if (match) {
        const type = match[1].toLowerCase();
        const id = match[2];
        return `https://open.spotify.com/embed/${type}/${id}`;
    }

    // Fallback heuristic for URLs that contain track/ but not in standard form
    if (u.includes('open.spotify.com/') && u.includes('track/')) {
        return u.replace('open.spotify.com/track/', 'open.spotify.com/embed/track/');
    }

    return u;
};

export const toSpotifyOpenUrl = (url: string): string => {
    if (!url) return '';
    const u = String(url).trim();
    if (!u) return '';
    if (!isSpotifyUrl(u)) return u;

    // Convert embed URLs to canonical open URLs.
    // Example: https://open.spotify.com/embed/track/{id} -> https://open.spotify.com/track/{id}
    if (u.includes('open.spotify.com/embed/')) {
        return u.replace('open.spotify.com/embed/', 'open.spotify.com/');
    }

    // Already canonical (or a spotify.link short URL)
    return u;
};

const extractIframeSrc = (html: string): string | null => {
    if (!html) return null;
    // Example: <iframe src="https://open.spotify.com/embed/track/..." ...></iframe>
    const match = html.match(/src\s*=\s*"(https?:\/\/open\.spotify\.com\/embed\/[^"]+)"/i);
    return match?.[1] || null;
};

// Best-effort resolver for Spotify shortlinks like https://spotify.link/... which can't be reliably expanded client-side due to CORS.
// Uses Spotify's own oEmbed endpoint and extracts the iframe src.
export const resolveSpotifyEmbedUrl = async (url: string): Promise<string | null> => {
    if (!url) return null;
    const raw = String(url).trim();
    if (!raw) return null;

    const immediate = toSpotifyEmbedUrl(raw);
    if (immediate.includes('/embed/')) return immediate;

    try {
        const response = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(raw)}`);
        if (!response.ok) return null;
        const data = await response.json();

        const html = typeof data?.html === 'string' ? data.html : '';
        const src = extractIframeSrc(html);
        return src;
    } catch (e) {
        return null;
    }
};

export type TrackMetadata = {
    title?: string;
    author_name?: string;
    thumbnail_url?: string;
};

type CacheEntry = { t: number; v: TrackMetadata };
const META_CACHE_KEY = 'dj-pimpim:trackMeta:v1';
const META_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const readMetaCache = (): Record<string, CacheEntry> => {
    try {
        const raw = localStorage.getItem(META_CACHE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
        return {};
    } catch {
        return {};
    }
};

const writeMetaCache = (cache: Record<string, CacheEntry>) => {
    try {
        localStorage.setItem(META_CACHE_KEY, JSON.stringify(cache));
    } catch {
        // ignore quota / private mode
    }
};

const getCachedMeta = (url: string): TrackMetadata | null => {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return null;
    const cache = readMetaCache();
    const entry = cache[url];
    if (!entry) return null;
    if (Date.now() - entry.t > META_CACHE_TTL_MS) return null;
    return entry.v;
};

const setCachedMeta = (url: string, meta: TrackMetadata) => {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    const cache = readMetaCache();
    cache[url] = { t: Date.now(), v: meta };
    writeMetaCache(cache);
};

export const fetchTrackMetadata = async (url: string): Promise<TrackMetadata | null> => {
    if (!url) return null;

    const raw = String(url).trim();
    if (!raw) return null;

    const cached = getCachedMeta(raw);
    if (cached) return cached;

    // YouTube Metadata
    if (getYouTubeId(raw)) {
        try {
            const response = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(normalizeYoutubeUrl(raw))}`);
            if (!response.ok) return null;
            const data = await response.json();
            const meta: TrackMetadata = {
                title: data.title,
                author_name: data.author_name,
                thumbnail_url: data.thumbnail_url
            };
            setCachedMeta(raw, meta);
            return meta;
        } catch (error) {
            console.warn("Failed to fetch metadata", error);
            return null;
        }
    }

    // Spotify Metadata via oEmbed
    if (isSpotifyUrl(raw)) {
        try {
            // Spotify frequently blocks/changes oEmbed endpoints. This is best-effort.
            const response = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(raw)}`);
            if (!response.ok) return null;
            const data = await response.json();

            // Spotify's oEmbed title is usually just the track/playlist name.
            // It doesn't reliably include artist, so we leave author_name unset.
            const title = typeof data?.title === 'string' ? data.title : undefined;
            const author = typeof data?.author_name === 'string' ? data.author_name : undefined;
            const thumb = typeof data?.thumbnail_url === 'string' ? data.thumbnail_url : undefined;

            // Sometimes title comes in as "Song Name"; sometimes "Song Name - Artist".
            // Keep it as-is to avoid incorrect parsing.
            const meta: TrackMetadata = { title, author_name: author, thumbnail_url: thumb };
            setCachedMeta(raw, meta);
            return meta;
        } catch (error) {
            console.warn("Failed to fetch Spotify metadata", error);
            return null;
        }
    }

    // Direct File Metadata (Simple extraction from URL)
    try {
        const urlObj = new URL(raw);
        const filename = urlObj.pathname.split('/').pop();
        if (filename) {
            // Remove extension
            const name = filename.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
            return {
                title: name.charAt(0).toUpperCase() + name.slice(1),
                author_name: "Unknown Artist"
            };
        }
    } catch (e) {
        // invalid url, ignore
    }

    return null;
};
