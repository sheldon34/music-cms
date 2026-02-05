import React, { useEffect, useState, useRef, Suspense, lazy } from 'react';
import { X, Minimize2, Maximize2, Play, Pause, ExternalLink, SkipBack, SkipForward, Volume2, VolumeX, Disc, Video as VideoIcon } from 'lucide-react';
import { TrackDto, TrackSource } from '../types';
import { getThumbnailFromUrl, getYouTubeId, isSpotifyUrl, normalizeYoutubeUrl, isVideo, toSpotifyOpenUrl } from '../utils/media';

interface PlayerProps {
    currentTrack: TrackDto | null;
    onClose: () => void;
}

const Player: React.FC<PlayerProps> = ({ currentTrack, onClose }) => {
    const [isMinimized, setIsMinimized] = useState(false);
    const [playing, setPlaying] = useState(true);
    const [volume, setVolume] = useState(0.8);
    const [muted, setMuted] = useState(false);
    const [played, setPlayed] = useState(0);
    const [duration, setDuration] = useState(0);
    const [seeking, setSeeking] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [showVideo, setShowVideo] = useState(false);
    const [playerError, setPlayerError] = useState<string | null>(null);

    const playerRef = useRef<any>(null);

    // react-player is heavy (HLS/DASH). Load it only when actually needed.
    const LazyReactPlayer = lazy(() => import('react-player'));

    useEffect(() => {
        if (currentTrack) {
            const rawUrl = String((currentTrack as any)?.storageUrl || '').trim();
            setIsMinimized(false);
            // Avoid autoplay restrictions: require explicit user click on Play.
            setPlaying(false);
            setPlayed(0);
            setIsLoading(true);
            setPlayerError(null);
            // Auto-show video only for actual video files (YouTube redirects out, so avoid the heavy video layout)
            setShowVideo(isVideo(rawUrl) && !getYouTubeId(rawUrl));

            if (!rawUrl) {
                setPlayerError('Missing media URL for this track.');
            }
        }
    }, [currentTrack]);

    if (!currentTrack) return null;

    const handlePlayPause = () => {
        const url = String((currentTrack as any)?.storageUrl || '').trim();
        const isYoutube = currentTrack.type === TrackSource.YOUTUBE || Boolean(getYouTubeId(url));
        const isSpotifyTrack = currentTrack.type === TrackSource.SPOTIFY || isSpotifyUrl(url);
        if (isYoutube && url) {
            window.open(normalizeYoutubeUrl(url), '_blank', 'noopener,noreferrer');
            return;
        }
        if (isSpotifyTrack && url) {
            window.open(toSpotifyOpenUrl(url), '_blank', 'noopener,noreferrer');
            return;
        }
        setPlaying(!playing);
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setVolume(parseFloat(e.target.value));
        if (parseFloat(e.target.value) > 0) {
            setMuted(false);
        }
    };

    const toggleMute = () => {
        setMuted(!muted);
    };

    const handleSeekMouseDown = () => {
        setSeeking(true);
    };

    const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPlayed(parseFloat(e.target.value));
    };

    const handleSeekMouseUp = (e: React.MouseEvent<HTMLInputElement>) => {
        setSeeking(false);
        if (playerRef.current) {
            playerRef.current.seekTo(parseFloat((e.target as HTMLInputElement).value));
        }
    };

    const handleProgress = (state: { played: number; loaded: number; playedSeconds: number; loadedSeconds: number }) => {
        if (!seeking) {
            setPlayed(state.played);
        }
    };

    const handleDuration = (duration: number) => {
        setDuration(duration);
        setIsLoading(false);
    };

    const formatTime = (seconds: number) => {
        const date = new Date(seconds * 1000);
        const mm = date.getUTCMinutes();
        const ss = date.getUTCSeconds().toString().padStart(2, '0');
        return `${mm}:${ss}`;
    };

    const rawUrl = String((currentTrack as any)?.storageUrl || '').trim();
    const isSpotify = currentTrack.type === TrackSource.SPOTIFY || isSpotifyUrl(rawUrl);
    const isYoutube = currentTrack.type === TrackSource.YOUTUBE || Boolean(getYouTubeId(rawUrl));
    const isVideoTrack = isVideo(rawUrl) || isYoutube;

    const playbackUrl = normalizeYoutubeUrl(rawUrl);

    const openOriginal = () => {
        if (!rawUrl) return;
        const urlToOpen = isYoutube ? normalizeYoutubeUrl(rawUrl) : (isSpotify ? toSpotifyOpenUrl(rawUrl) : rawUrl);
        window.open(urlToOpen, '_blank', 'noopener,noreferrer');
    };

    return (
        <div
            className={`fixed bottom-0 right-0 z-50 transition-all duration-500 ease-cubic-bezier(0.4, 0, 0.2, 1) shadow-[0_-10px_40px_rgba(0,0,0,0.5)] border-t border-mustard-500/30 backdrop-blur-xl bg-black/95
        ${isMinimized ? 'w-full md:w-96 bottom-6 right-6 rounded-xl border border-mustard-500/20' : 'w-full'}
        ${isMinimized ? 'h-24' : showVideo && !isSpotify ? 'h-auto md:h-screen md:bg-black/80' : 'h-28 md:h-32'}
      `}
        >
            {/* Full Screen Video Container (Only when not minimized + is Video + not Spotify) */}
            {!isMinimized && showVideo && !isSpotify && !isYoutube && (
                <div className="absolute inset-0 flex items-center justify-center z-0 bg-black">
                    <div className="w-full h-full max-w-6xl max-h-[80vh] aspect-video">
                        <Suspense fallback={<div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">Loading player…</div>}>
                            <LazyReactPlayer
                                ref={playerRef}
                                url={playbackUrl}
                                playing={playing}
                                volume={volume}
                                muted={muted}
                                onProgress={handleProgress}
                                onDuration={handleDuration}
                                width="100%"
                                height="100%"
                                playsinline={true}
                                onError={(e: any) => {
                                    console.error("ReactPlayer Error:", e);
                                    setPlayerError('Playback failed. Check the link or try another track.');
                                }}
                                config={{
                                    youtube: {
                                        // Keep controls on for reliability and to allow user-initiated playback.
                                        playerVars: { showinfo: 0, controls: 1, autoplay: 0, playsinline: 1 }
                                    }
                                }}
                            />
                        </Suspense>
                    </div>
                </div>
            )}

            <div className={`w-full relative z-10 ${isMinimized ? 'h-full' : (showVideo && !isSpotify ? 'h-24 absolute bottom-0 bg-black/90 border-t border-white/10' : 'h-full')} flex items-center px-4 md:px-8 gap-6`}>

                {/* Track Info */}
                <div className="flex items-center gap-4 min-w-[140px] w-1/3 md:w-1/4">
                    <div className={`relative w-12 h-12 md:w-16 md:h-16 rounded bg-dark-800 overflow-hidden flex-shrink-0 border border-white/10 ${playing && !showVideo ? 'animate-pulse-slow' : ''}`}>
                        {/* Show thumbnail if audio only or minimized */}
                        {(isSpotify || isMinimized || !showVideo) && (
                            <img
                                src={currentTrack.thumbnailUrl || getThumbnailFromUrl(rawUrl, currentTrack.id ?? currentTrack.videoId)}
                                alt="Album Art"
                                className="w-full h-full object-cover opacity-80"
                                onError={(e) => {
                                    const img = e.currentTarget;
                                    if (img.dataset.fallbackApplied === '1') return;
                                    img.dataset.fallbackApplied = '1';
                                    img.src = `https://picsum.photos/seed/${currentTrack.id ?? currentTrack.videoId ?? 'fallback'}/500/500`;
                                }}
                            />
                        )}

                        {/* Overlay Icon */}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                            {isSpotify ? (
                                <div className="text-green-500"><Volume2 size={20} /></div>
                            ) : isVideoTrack ? (
                                <VideoIcon size={20} className="text-mustard-500" />
                            ) : (
                                <Disc size={20} className={`text-mustard-500 ${playing ? 'animate-spin-slow' : ''}`} />
                            )}
                        </div>
                    </div>
                    <div className="flex flex-col overflow-hidden">
                        <span className="text-white font-display font-bold uppercase truncate text-xs md:text-sm tracking-wider">
                            {currentTrack.title || 'Untitled Track'}
                        </span>
                        <span className="text-gray-400 text-[10px] md:text-xs truncate font-medium">
                            {currentTrack.artist || 'DJ PimPim'}
                        </span>
                    </div>
                </div>

                {/* Center Section: Controls or Spotify Embed */}
                <div className="flex-1 flex justify-center max-w-2xl px-2">
                    {isYoutube ? (
                        <div className="w-full flex items-center justify-center gap-3 text-gray-200 text-xs md:text-sm">
                            <span className="opacity-80">This media opens on YouTube.</span>
                            <button
                                className="px-3 py-2 rounded bg-red-600 text-white font-bold hover:bg-red-500 transition-colors flex items-center gap-2"
                                onClick={openOriginal}
                                type="button"
                            >
                                <ExternalLink size={16} /> Watch on YouTube
                            </button>
                        </div>
                    ) : isSpotify ? (
                        <div className="w-full flex items-center justify-center gap-3 text-gray-200 text-xs md:text-sm">
                            <span className="opacity-80">This media opens on Spotify.</span>
                            <button
                                className="px-3 py-2 rounded bg-green-500 text-black font-bold hover:bg-green-400 transition-colors flex items-center gap-2"
                                onClick={openOriginal}
                                type="button"
                            >
                                <ExternalLink size={16} /> Open in Spotify
                            </button>
                        </div>
                    ) : !isSpotify ? (
                        <div className="flex flex-col items-center w-full">
                            {/* Controls */}
                            <div className="flex items-center gap-4 md:gap-6 mb-1 md:mb-2">
                                <button className="text-gray-400 hover:text-white transition-colors">
                                    <SkipBack size={18} />
                                </button>
                                <button
                                    onClick={handlePlayPause}
                                    className="w-8 h-8 md:w-10 md:h-10 bg-white text-black rounded-full flex items-center justify-center hover:bg-mustard-500 hover:scale-105 transition-all shadow-lg shadow-white/10"
                                >
                                    {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-1" />}
                                </button>
                                <button className="text-gray-400 hover:text-white transition-colors">
                                    <SkipForward size={18} />
                                </button>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full flex items-center gap-2 md:gap-3 text-[10px] md:text-xs text-gray-500 font-mono">
                                <span className="min-w-[35px] text-right">{formatTime(duration * played)}</span>
                                <div className="flex-1 h-1 bg-dark-700 rounded-full relative group cursor-pointer">
                                    <input
                                        type='range' min={0} max={0.999999} step='any'
                                        value={played}
                                        onMouseDown={handleSeekMouseDown}
                                        onChange={handleSeekChange}
                                        onMouseUp={handleSeekMouseUp}
                                        className="absolute inset-0 w-full h-full opacity-0 z-10 cursor-pointer"
                                    />
                                    <div
                                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-mustard-600 to-mustard-400 rounded-full transition-all duration-100"
                                        style={{ width: `${played * 100}%` }}
                                    ></div>
                                </div>
                                <span className="min-w-[35px]">{formatTime(duration)}</span>
                            </div>
                        </div>
                    ) : null}
                </div>

                {/* Volume & Window Controls */}
                <div className="flex items-center gap-2 md:gap-4 w-1/3 md:w-1/4 justify-end">
                    {rawUrl && (
                        <button
                            onClick={openOriginal}
                            className="hidden md:flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                            title="Open original link"
                            type="button"
                        >
                            <ExternalLink size={16} />
                        </button>
                    )}
                    {!isSpotify && (
                        <div className="hidden md:flex items-center gap-2 group">
                            <button onClick={toggleMute} className="text-gray-400 hover:text-white">
                                {muted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                            </button>
                            <div className="w-16 h-1 bg-dark-700 rounded-full relative overflow-hidden">
                                <div
                                    className="absolute top-0 left-0 h-full bg-gray-400 group-hover:bg-mustard-500 transition-colors"
                                    style={{ width: `${muted ? 0 : volume * 100}%` }}
                                ></div>
                                <input
                                    type='range' min={0} max={1} step='any'
                                    value={muted ? 0 : volume}
                                    onChange={handleVolumeChange}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                            </div>
                        </div>
                    )}

                    <div className="h-8 w-[1px] bg-white/10 mx-2 hidden md:block"></div>

                    {/* Toggle between Audio/Video mode if supported */}
                    {isVideoTrack && !isSpotify && !isYoutube && !isMinimized && (
                        <button
                            onClick={() => setShowVideo(!showVideo)}
                            className={`text-gray-400 hover:text-white transition-colors hidden md:block ${showVideo ? 'text-mustard-500' : ''}`}
                            title={showVideo ? "Switch to Audio only" : "Switch to Video"}
                        >
                            {showVideo ? <Minimize2 size={16} /> : <VideoIcon size={16} />}
                        </button>
                    )}

                    <button onClick={() => setIsMinimized(!isMinimized)} className="text-gray-400 hover:text-white transition-colors">
                        {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
                    </button>
                    <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors">
                        <X size={16} />
                    </button>
                </div>

                {/* Hidden Player for Audio Mode */}
                {!isSpotify && !isYoutube && (!showVideo || isMinimized) && (
                    <div className="fixed -top-[1000px] left-0 w-1 h-1 opacity-0 pointer-events-none overflow-hidden">
                        <Suspense fallback={null}>
                            <LazyReactPlayer
                                ref={playerRef}
                                url={playbackUrl}
                                playing={playing}
                                volume={volume}
                                muted={muted}
                                onProgress={handleProgress}
                                onDuration={handleDuration}
                                width="100%"
                                height="100%"
                                playsinline={true}
                                onError={(e: any) => {
                                    console.error("ReactPlayer Error:", e);
                                    setPlayerError('Playback failed. Check the link or try another track.');
                                }}
                                config={{
                                    youtube: {
                                        playerVars: { showinfo: 0, controls: 1, autoplay: 0, playsinline: 1 }
                                    }
                                }}
                            />
                        </Suspense>
                    </div>
                )}
            </div>

            {/* Basic error banner (prevents "blank" feeling if something fails) */}
            {playerError && (
                <div className="absolute top-0 left-0 right-0 px-4 py-2 text-xs md:text-sm bg-red-500/15 text-red-200 border-b border-red-500/30">
                    {playerError}
                </div>
            )}
        </div>
    );
};

export default Player;
