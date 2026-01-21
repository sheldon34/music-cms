import React, { useEffect, useState } from 'react';
import { X, Minimize2, Maximize2, Play, Pause, ExternalLink } from 'lucide-react';
import { TrackDto, TrackSource } from '../types';

interface PlayerProps {
  currentTrack: TrackDto | null;
  onClose: () => void;
}

const Player: React.FC<PlayerProps> = ({ currentTrack, onClose }) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (currentTrack) {
      setIsMinimized(false);
      setIsLoading(true);
    }
  }, [currentTrack]);

  if (!currentTrack) return null;

  // Function to render different player types based on storageUrl
  const renderContent = () => {
    // Basic YouTube Embed handling
    if (currentTrack.storageUrl.includes('youtube') || currentTrack.storageUrl.includes('youtu.be')) {
      let embedUrl = currentTrack.storageUrl;
      // Convert standard watch URL to embed if necessary (simple heuristic)
      if (embedUrl.includes('watch?v=')) {
          embedUrl = embedUrl.replace('watch?v=', 'embed/');
      }
      return (
        <iframe 
          className="w-full h-full"
          src={`${embedUrl}?autoplay=1&enablejsapi=1`} 
          title="YouTube video player" 
          frameBorder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowFullScreen
          onLoad={() => setIsLoading(false)}
        ></iframe>
      );
    }
    
    // Spotify handling
    if (currentTrack.storageUrl.includes('spotify')) {
         return (
             <iframe 
                src={currentTrack.storageUrl.replace('track/', 'embed/track/')} 
                className="w-full h-full" 
                frameBorder="0" 
                allow="encrypted-media"
                onLoad={() => setIsLoading(false)}
             ></iframe>
         );
    }

    // Default Audio Fallback (MP3)
    return (
      <div className="flex flex-col items-center justify-center h-full bg-dark-800 text-white gap-4">
        <div className="text-mustard-500 font-display text-xl">{currentTrack.title || 'Unknown Track'}</div>
        <audio controls autoPlay src={currentTrack.storageUrl} className="w-3/4" onCanPlay={() => setIsLoading(false)} />
      </div>
    );
  };

  return (
    <div 
      className={`fixed bottom-0 right-0 z-40 transition-all duration-500 ease-in-out shadow-2xl border-t border-mustard-500/30
        ${isMinimized ? 'w-full md:w-80 h-16 bg-dark-900' : 'w-full h-24 md:h-96 md:w-full bg-black'}
      `}
    >
      {/* Control Bar */}
      <div className="absolute top-0 left-0 w-full h-8 bg-mustard-500 flex items-center justify-between px-4">
        <span className="text-black font-bold text-xs uppercase tracking-widest truncate">
          Now Playing: {currentTrack.title || 'Selected Track'}
        </span>
        <div className="flex gap-2 text-black">
          <button onClick={() => setIsMinimized(!isMinimized)} className="hover:opacity-70">
            {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
          </button>
          <button onClick={onClose} className="hover:opacity-70">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className={`w-full h-full pt-8 relative ${isMinimized ? 'hidden' : 'block'}`}>
         {renderContent()}
         {isLoading && (
             <div className="absolute inset-0 pt-8 flex items-center justify-center bg-dark-900 text-mustard-500">
                 Loading...
             </div>
         )}
      </div>

      {/* Minimized View */}
      {isMinimized && (
          <div className="h-full pt-8 flex items-center justify-between px-6 bg-dark-900 text-white">
              <div className="flex flex-col">
                  <span className="font-display font-bold text-mustard-500">{currentTrack.title || 'Track'}</span>
                  <span className="text-xs text-gray-400">Playing via {currentTrack.type || 'Web'}</span>
              </div>
              <a href={currentTrack.storageUrl} target="_blank" rel="noreferrer" className="text-xs flex items-center gap-1 hover:text-mustard-500">
                  OPEN SOURCE <ExternalLink size={12}/>
              </a>
          </div>
      )}
    </div>
  );
};

export default Player;