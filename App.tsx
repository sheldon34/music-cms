import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/Navbar';
import { fetchPublicSiteData } from './services/cms';
import {
  DEFAULT_SITE_SETTINGS,
  EventsDto,
  MerchandiseDto,
  SiteSettings,
  TrackDto,
  EventStatus,
} from './types';
import { Calendar, MapPin, Ticket, PlayCircle, ChevronDown, AudioWaveform, MessageCircle } from 'lucide-react';
import {
  fetchTrackMetadata,
  getThumbnailFromUrl,
  getYouTubeId,
  isSpotifyUrl,
  normalizeYoutubeUrl,
  toSpotifyOpenUrl,
} from './utils/media';
import { parseLocalDate } from './utils/date';

const Player = lazy(() => import('./components/Player'));
const StudioPage = lazy(() => import('./components/StudioPage'));

const PublicWebsite: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [currentTrack, setCurrentTrack] = useState<TrackDto | null>(null);

  // CMS Content State
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [events, setEvents] = useState<EventsDto[]>([]);
  const [merch, setMerch] = useState<MerchandiseDto[]>([]);
  const [tracks, setTracks] = useState<TrackDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cmsError, setCmsError] = useState<string | null>(null);

  const runWhenIdle = (fn: () => void) => {
    if (typeof (window as any).requestIdleCallback === 'function') {
      (window as any).requestIdleCallback(fn, { timeout: 1500 });
    } else {
      setTimeout(fn, 200);
    }
  };

  // Prefetch the Player chunk when the browser is idle so first playback feels instant,
  // without paying the cost during initial render.
  useEffect(() => {
    runWhenIdle(() => {
      import('./components/Player');
    });
  }, []);

  const hydrateTracksFromUrls = useCallback(async (currentTracks: TrackDto[]) => {
    const CONCURRENCY = 2;
    const queue = currentTracks
      .filter((t) => Boolean(String(t?.storageUrl || '').trim()))
      .filter((t) => {
        const needsTitle =
          !t.title ||
          String(t.title).trim().length === 0 ||
          t.title === 'Unknown Track' ||
          t.title === 'Untitled Track';
        const needsThumb = !t.thumbnailUrl;
        return needsTitle || needsThumb;
      });

    let idx = 0;
    const workers = new Array(CONCURRENCY).fill(0).map(async () => {
      while (idx < queue.length) {
        const t = queue[idx++];
        try {
          const meta = await fetchTrackMetadata(String(t.storageUrl));
          if (!meta) continue;

          setTracks((prev) =>
            prev.map((pt) => {
              if (pt.id !== t.id || String(pt?.storageUrl || '') !== String(t?.storageUrl || '')) {
                return pt;
              }
              const next: TrackDto = { ...pt };
              if (
                (!next.title || next.title === 'Unknown Track' || next.title === 'Untitled Track') &&
                meta.title
              ) {
                next.title = meta.title;
              }
              if ((!next.artist || next.artist.trim().length === 0) && meta.author_name) {
                next.artist = meta.author_name;
              }
              if (!next.thumbnailUrl && meta.thumbnail_url) {
                next.thumbnailUrl = meta.thumbnail_url;
              }
              return next;
            })
          );
        } catch {
          // ignore individual metadata fetch failures
        }
      }
    });

    await Promise.all(workers);
  }, []);

  const loadContent = useCallback(async () => {
    setIsLoading(true);
    setCmsError(null);

    const result = await fetchPublicSiteData();
    setSettings(result.settings);
    setEvents(result.events);
    setMerch(result.merchandise);
    setTracks(result.tracks);
    setCmsError(result.error ?? null);
    setIsLoading(false);

    if (result.tracks.length > 0) {
      runWhenIdle(() => hydrateTracksFromUrls(result.tracks));
    }
  }, [hydrateTracksFromUrls]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  useEffect(() => {
    if (settings.siteTitle) {
      document.title = settings.siteTitle;
    }
  }, [settings.siteTitle]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Initial Theme Set
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  // Safe scrolling helper
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const whatsappDigits = settings.whatsappNumber.replace(/\D/g, '') || '254700000000';
  const footerBrandParts = settings.artistName.trim().split(/\s+/);
  const footerLead = footerBrandParts.length > 1 ? footerBrandParts.slice(0, -1).join(' ') : '';
  const footerAccent =
    footerBrandParts.length > 1 ? footerBrandParts[footerBrandParts.length - 1] : settings.artistName;

  const socialButtons = [
    { label: 'IG', url: settings.instagramUrl, name: 'Instagram' },
    { label: 'YT', url: settings.youtubeUrl, name: 'YouTube' },
    { label: 'SP', url: settings.spotifyUrl, name: 'Spotify' },
  ];

  return (
    <div
      className={`min-h-screen font-sans transition-colors duration-300 ${
        isDarkMode ? 'bg-dark-900 text-white' : 'bg-gray-100 text-dark-900'
      }`}
    >
      <Navbar
        toggleTheme={toggleTheme}
        isDarkMode={isDarkMode}
        artistName={settings.artistName}
      />

      {/* HERO SECTION */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <video
            key={settings.heroVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={settings.heroPosterUrl}
            className="w-full h-full object-cover"
          >
            <source src={settings.heroVideoUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>

          <div className="absolute inset-0 bg-dark-900/30"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-transparent to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-dark-900/50 via-transparent to-transparent"></div>
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <div className="flex justify-center mb-6">
            <div className="p-4 border-2 border-mustard-500 rounded-full bg-black/50 backdrop-blur-md animate-pulse">
              <AudioWaveform size={48} className="text-mustard-500" />
            </div>
          </div>

          <h1 className="text-8xl md:text-9xl font-display font-bold text-white tracking-tighter mb-2 drop-shadow-2xl mix-blend-overlay opacity-90">
            {settings.heroTitle}
          </h1>
          <h1 className="text-8xl md:text-9xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 tracking-tighter mb-6 -mt-[0.9em] drop-shadow-xl z-10 relative">
            {settings.heroTitle}
          </h1>

          <p className="text-xl md:text-2xl text-mustard-400 font-display tracking-[0.5em] uppercase mb-10 font-bold drop-shadow-md">
            {settings.heroSubtitle}
          </p>

          <div className="flex flex-col md:flex-row justify-center gap-6">
            <button
              onClick={() => scrollToSection('music')}
              className="group relative px-8 py-4 bg-mustard-500 text-black font-display font-bold uppercase tracking-widest overflow-hidden cursor-pointer"
            >
              <span className="relative z-10 group-hover:text-white transition-colors duration-300">
                {settings.listenNowLabel}
              </span>
              <div className="absolute inset-0 bg-black transform -translate-x-full skew-x-12 group-hover:translate-x-0 transition-transform duration-300 origin-left"></div>
            </button>
            <button
              onClick={() => scrollToSection('tour')}
              className="group relative px-8 py-4 border-2 border-white text-white font-display font-bold uppercase tracking-widest overflow-hidden hover:border-mustard-500 cursor-pointer"
            >
              <span className="relative z-10 group-hover:text-mustard-500 transition-colors duration-300">
                {settings.tourDatesLabel}
              </span>
            </button>
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce z-10 text-white flex flex-col items-center gap-2 opacity-70">
          <span className="text-[10px] uppercase tracking-[0.2em]">Scroll</span>
          <ChevronDown size={20} />
        </div>
      </section>

      {cmsError && (
        <div className="bg-red-950/60 border-y border-red-500/30 px-4 py-3 text-center text-sm text-red-200 flex items-center justify-center gap-4">
          <span>{cmsError}</span>
          <button
            type="button"
            onClick={loadContent}
            className="px-3 py-1 bg-mustard-500 text-black font-display font-bold uppercase text-xs tracking-wider hover:bg-mustard-400 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* MUSIC SECTION */}
      <section id="music" className={`py-24 px-4 ${isDarkMode ? 'bg-dark-800' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-12">
            <h2 className="text-5xl md:text-7xl font-display font-bold leading-none">
              {settings.musicHeadingPrimary} <br />
              <span className="text-mustard-500">{settings.musicHeadingAccent}</span>
            </h2>
            <div className="hidden md:block h-1 w-32 bg-mustard-500 mb-4"></div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="aspect-square bg-gray-900/60 animate-pulse border border-white/5"
                />
              ))}
            </div>
          ) : tracks.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-gray-700 text-gray-400 font-display uppercase tracking-widest">
              No releases published yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {tracks.map((track, index) => (
                <div
                  key={track.id || `track-${track.videoId || track.storageUrl || 'idx'}-${index}`}
                  className="group relative aspect-square overflow-hidden bg-gray-900 cursor-pointer"
                  onClick={() => {
                    const url = String(track?.storageUrl || '').trim();
                    const isYoutube = track.type === 'YOUTUBE' || Boolean(getYouTubeId(url));
                    const isSpotify = track.type === 'SPOTIFY' || isSpotifyUrl(url);
                    if (isYoutube && url) {
                      window.open(normalizeYoutubeUrl(url), '_blank', 'noopener,noreferrer');
                      return;
                    }
                    if (isSpotify && url) {
                      window.open(toSpotifyOpenUrl(url), '_blank', 'noopener,noreferrer');
                      return;
                    }
                    setCurrentTrack(track);
                  }}
                >
                  <img
                    src={
                      track.thumbnailUrl ||
                      getThumbnailFromUrl(track.storageUrl, track.id || track.videoId || index)
                    }
                    alt={track.title || 'Track artwork'}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if ((img as any).dataset?.fallbackApplied === '1') return;
                      (img as any).dataset.fallbackApplied = '1';
                      img.src = `https://picsum.photos/seed/${track.id || track.videoId || index}/800/800`;
                    }}
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-60 group-hover:scale-110 transition-all duration-700 ease-out"
                  />
                  <div className="absolute inset-0 flex flex-col justify-end p-8 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-100 transition-opacity duration-300">
                    <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      <span className="bg-mustard-500 text-black text-xs font-bold px-2 py-1 uppercase mb-2 inline-block">
                        {track.type}
                      </span>
                      <h3 className="text-3xl font-display font-bold text-white leading-none mb-1">
                        {track.title || `Track ${index + 1}`}
                      </h3>
                      <div className="flex items-center gap-2 text-mustard-500 font-bold uppercase tracking-widest text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                        <PlayCircle size={16} /> Play Track
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TOUR SECTION */}
      <section
        id="tour"
        className={`py-24 px-4 relative overflow-hidden ${isDarkMode ? 'bg-dark-900' : 'bg-gray-100'}`}
      >
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-mustard-500/10 rounded-full blur-3xl"></div>

        <div className="max-w-6xl mx-auto relative z-10">
          <h2 className="text-5xl md:text-7xl font-display font-bold mb-16 text-center text-stroke">
            {settings.tourHeadingPrimary}{' '}
            <span className="text-mustard-500">{settings.tourHeadingAccent}</span>
          </h2>

          {isLoading ? (
            <div className="space-y-2">
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className={`h-32 animate-pulse border-l-4 border-mustard-500/40 ${
                    isDarkMode ? 'bg-dark-800' : 'bg-white'
                  }`}
                />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-gray-700 text-gray-400 font-display uppercase tracking-widest">
              No tour dates announced yet.
            </div>
          ) : (
            <div className="space-y-2">
              {events.map((event) => {
                const parsed = parseLocalDate(String(event?.startDate || ''));
                const displayDate = parsed || new Date(String(event?.startDate || ''));
                let cardClasses =
                  'border-l-4 transition-all duration-300 hover:bg-opacity-5 relative overflow-hidden ';

                if (
                  event.status === EventStatus.SOLD_OUT ||
                  event.status === EventStatus.CANCELLED ||
                  event.status === EventStatus.PAST
                ) {
                  cardClasses += 'border-red-500 opacity-60 ';
                  cardClasses += isDarkMode ? 'bg-dark-800' : 'bg-white shadow';
                } else {
                  cardClasses += 'border-mustard-500 ';
                  cardClasses += isDarkMode ? 'bg-dark-800' : 'bg-white shadow-lg hover:shadow-xl';
                }

                return (
                  <div
                    key={event.id}
                    className={`group flex flex-col md:flex-row items-center justify-between p-8 ${cardClasses}`}
                  >
                    <div className="absolute inset-0 bg-mustard-500/10 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500 z-0"></div>

                    <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left z-10 w-full md:w-auto">
                      <div
                        className={`flex flex-col items-center justify-center w-24 h-24 border group-hover:border-mustard-500 transition-colors rounded-none ${
                          isDarkMode ? 'border-gray-700' : 'border-gray-200'
                        }`}
                      >
                        <span
                          className={`text-3xl font-display font-bold ${
                            isDarkMode ? 'text-white' : 'text-dark-900'
                          }`}
                        >
                          {Number.isFinite(displayDate.getTime()) ? displayDate.getUTCDate() : ''}
                        </span>
                        <span className="text-sm uppercase text-mustard-500 font-bold tracking-wider">
                          {Number.isFinite(displayDate.getTime())
                            ? displayDate.toLocaleString('default', {
                                month: 'short',
                                timeZone: 'UTC',
                              })
                            : ''}
                        </span>
                      </div>
                      <div>
                        <h3
                          className={`text-3xl font-display font-bold uppercase ${
                            isDarkMode ? 'text-white' : 'text-dark-900'
                          }`}
                        >
                          {event.title}
                        </h3>
                        <div className="flex items-center gap-6 text-sm text-gray-400 mt-2 justify-center md:justify-start uppercase tracking-wider">
                          <span className="flex items-center gap-2">
                            <MapPin size={16} className="text-mustard-500" /> {event.location}
                          </span>
                          <span className="flex items-center gap-2">
                            <Calendar size={16} className="text-mustard-500" /> {event.venueName}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 md:mt-0 z-10">
                      {event.status === EventStatus.SOLD_OUT ? (
                        <button
                          disabled
                          className="px-8 py-4 border border-gray-700 text-gray-500 font-display font-bold uppercase cursor-not-allowed tracking-widest"
                        >
                          Sold Out
                        </button>
                      ) : event.status === EventStatus.CANCELLED ? (
                        <button
                          disabled
                          className="px-8 py-4 border border-gray-700 text-gray-500 font-display font-bold uppercase cursor-not-allowed tracking-widest"
                        >
                          Cancelled
                        </button>
                      ) : event.status === EventStatus.PAST ? (
                        <button
                          disabled
                          className="px-8 py-4 border border-gray-700 text-gray-500 font-display font-bold uppercase cursor-not-allowed tracking-widest"
                        >
                          Past Event
                        </button>
                      ) : event.ticketLink ? (
                        <a
                          href={event.ticketLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-3 px-8 py-4 font-display font-bold uppercase tracking-widest hover:bg-mustard-500 transition-colors duration-300 ${
                            isDarkMode ? 'bg-white text-black' : 'bg-black text-white hover:text-black'
                          }`}
                        >
                          <Ticket size={18} /> Tickets
                        </a>
                      ) : (
                        <button
                          disabled
                          className="px-8 py-4 border border-gray-700 text-gray-500 font-display font-bold uppercase cursor-not-allowed tracking-widest"
                        >
                          Tickets Soon
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* MERCH SECTION */}
      <section id="merch" className={`py-24 px-4 ${isDarkMode ? 'bg-dark-800' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl md:text-7xl font-display font-bold mb-16 text-right">
            {settings.merchHeadingPrimary}{' '}
            <span className="text-mustard-500">{settings.merchHeadingAccent}</span>
          </h2>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="flex flex-col">
                  <div className="aspect-[3/4] bg-gray-800/40 animate-pulse mb-6" />
                  <div className="h-5 w-2/3 mx-auto bg-gray-800/40 animate-pulse mb-2" />
                  <div className="h-4 w-1/3 mx-auto bg-gray-800/40 animate-pulse" />
                </div>
              ))}
            </div>
          ) : merch.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-gray-700 text-gray-400 font-display uppercase tracking-widest">
              No merchandise available right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
              {merch.map((item) => (
                <div key={item.merchandiseId} className="group flex flex-col">
                  <div className="relative overflow-hidden aspect-[3/4] bg-gray-200 mb-6">
                    <img
                      src={
                        item.merchandiseImg ||
                        `https://picsum.photos/seed/${encodeURIComponent(item.merchandiseId)}/400/500`
                      }
                      alt={item.merchandiseName}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.dataset.fallbackApplied === '1') return;
                        img.dataset.fallbackApplied = '1';
                        img.src = `https://picsum.photos/seed/${encodeURIComponent(item.merchandiseId)}/400/500`;
                      }}
                      className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-mustard-500/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center translate-y-4 group-hover:translate-y-0 transform">
                      <button
                        type="button"
                        onClick={() =>
                          window.open(
                            `https://wa.me/${whatsappDigits}?text=I'm interested in buying ${encodeURIComponent(
                              item.merchandiseName
                            )}`,
                            '_blank',
                            'noopener,noreferrer'
                          )
                        }
                        className="border-2 border-black text-black px-4 py-3 font-display font-bold uppercase tracking-widest hover:bg-black hover:text-mustard-500 transition-colors flex items-center gap-2 text-sm"
                      >
                        <MessageCircle size={16} /> Order via WhatsApp
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-center text-center">
                    <h3
                      className={`font-display font-bold uppercase text-xl tracking-wide ${
                        isDarkMode ? 'text-white' : 'text-dark-900'
                      }`}
                    >
                      {item.merchandiseName}
                    </h3>
                    <span className="text-mustard-500 font-display font-bold text-lg mt-1">
                      {item.merchandisePrice}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-black py-16 border-t border-gray-900 mb-16 md:mb-0">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left">
            <span className="text-4xl font-display font-bold text-white tracking-tighter">
              {footerLead ? `${footerLead} ` : ''}
              <span className="text-mustard-500">{footerAccent}</span>
            </span>
            <p className="text-gray-500 text-sm mt-2 uppercase tracking-widest">
              {settings.managementLabel}
            </p>
            {settings.bookingEmail && (
              <p className="text-gray-500 text-xs mt-1">
                <a
                  href={`mailto:${settings.bookingEmail}`}
                  className="hover:text-mustard-500 transition-colors"
                >
                  {settings.bookingEmail}
                </a>
              </p>
            )}
          </div>
          <div className="flex gap-6">
            {socialButtons.map((social) =>
              social.url ? (
                <a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-mustard-500 hover:text-black transition-colors cursor-pointer text-white"
                >
                  {social.label}
                </a>
              ) : (
                <button
                  key={social.label}
                  type="button"
                  aria-label={social.name}
                  className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-mustard-500 hover:text-black transition-colors cursor-pointer text-white"
                >
                  {social.label}
                </button>
              )
            )}
          </div>
          <div className="text-gray-600 text-xs">
            &copy; {new Date().getFullYear()} {settings.copyrightName}. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Player (mounted only when needed to avoid loading it on first paint) */}
      {currentTrack && (
        <Suspense fallback={null}>
          <Player currentTrack={currentTrack} onClose={() => setCurrentTrack(null)} />
        </Suspense>
      )}
    </div>
  );
};

const App: React.FC = () => {
  const isStudioRoute =
    typeof window !== 'undefined' &&
    (window.location.pathname === '/studio' || window.location.pathname.startsWith('/studio/'));

  if (isStudioRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#121212] text-white flex items-center justify-center font-display uppercase tracking-widest">
            Loading Sanity Studio…
          </div>
        }
      >
        <StudioPage />
      </Suspense>
    );
  }

  return (
    <>
      <ToastContainer
        position="bottom-right"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
      <PublicWebsite />
    </>
  );
};

export default App;
