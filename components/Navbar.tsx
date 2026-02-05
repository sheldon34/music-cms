import React, { useRef, useState, useEffect } from 'react';
import { Menu, X, Sun, Moon, AudioWaveform, LayoutDashboard, Camera } from 'lucide-react';
import { useAuth0 } from '@auth0/auth0-react';
import { toast } from 'react-toastify';
import { UploadService } from '../services/api';

interface NavbarProps {
  toggleTheme: () => void;
  isDarkMode: boolean;
  onOpenAdmin: () => void;
  isAdmin: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ toggleTheme, isDarkMode, onOpenAdmin, isAdmin }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { loginWithPopup, logout, isAuthenticated, user } = useAuth0();

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const avatarStorageKey = `dj-pimpim:avatarUrl:${String((user as any)?.sub || 'anon')}`;

  useEffect(() => {
    if (!isAuthenticated) {
      setAvatarUrl('');
      return;
    }
    const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(avatarStorageKey) : null;
    setAvatarUrl(stored || String((user as any)?.picture || ''));
  }, [isAuthenticated, avatarStorageKey, user]);

  const onPickAvatar = () => {
    if (!isAuthenticated) return;
    avatarInputRef.current?.click();
  };

  const onAvatarFile = async (file: File | null) => {
    if (!file) return;
    try {
      setIsUploadingAvatar(true);
      const url = await UploadService.uploadImage(file);
      setIsUploadingAvatar(false);

      try {
        localStorage.setItem(avatarStorageKey, url);
      } catch {
        // ignore
      }
      setAvatarUrl(url);
      toast.success('Avatar updated.');
    } catch (e: any) {
      setIsUploadingAvatar(false);
      toast.error(e?.message || 'Avatar upload failed.');
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setIsOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { name: 'Music', id: 'music' },
    { name: 'Tour', id: 'tour' },
    { name: 'Merch', id: 'merch' },
  ];

  // Dynamic Styles based on Theme and Scroll
  const navBackgroundClass = scrolled 
    ? (isDarkMode ? 'glass-panel py-2 border-b border-white/10' : 'bg-white/95 backdrop-blur-md shadow-md py-2 border-b border-gray-200') 
    : 'bg-transparent py-6';

  const textColorClass = (scrolled && !isDarkMode) 
    ? 'text-dark-900 hover:text-mustard-600' 
    : 'text-gray-300 hover:text-mustard-500';

  const logoColorClass = (scrolled && !isDarkMode)
    ? 'text-dark-900'
    : 'text-white';

  const iconColorClass = (scrolled && !isDarkMode)
    ? 'text-dark-900 hover:text-mustard-600'
    : 'text-gray-300 hover:text-mustard-500';

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${navBackgroundClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="flex items-center gap-3">
              <div className={`p-1 border border-mustard-500 rounded ${isDarkMode || !scrolled ? 'bg-black/20' : 'bg-mustard-500/10'} backdrop-blur-sm`}>
                <AudioWaveform className="text-mustard-500 w-6 h-6" />
              </div>
              <span className={`text-3xl font-display font-bold tracking-tighter transition-colors ${logoColorClass}`}>
                DJ <span className="text-mustard-500">PIMPIM</span>
              </span>
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  onClick={() => scrollToSection(link.id)}
                  className={`font-display uppercase tracking-widest text-sm font-medium transition-colors duration-200 bg-transparent border-none cursor-pointer ${textColorClass}`}
                >
                  {link.name}
                </button>
              ))}
            </div>
          </div>

          {/* Right Side Icons */}
          <div className="hidden md:flex items-center space-x-4">
             {isAdmin && (
               <button 
                  onClick={onOpenAdmin}
                  className="px-3 py-1 bg-mustard-500/20 border border-mustard-500 text-mustard-500 rounded flex items-center gap-2 hover:bg-mustard-500 hover:text-black transition-colors"
                  title="Admin Dashboard"
               >
                 <LayoutDashboard size={18} />
                 <span className="text-xs font-bold uppercase">Admin</span>
               </button>
             )}

             <button onClick={toggleTheme} className={`transition-colors ${iconColorClass}`}>
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
             </button>

             {!isAuthenticated ? (
               <button 
                  onClick={() => loginWithPopup()}
                  className="px-4 py-2 border border-mustard-500 text-mustard-500 font-display text-xs uppercase tracking-widest hover:bg-mustard-500 hover:text-black transition-all"
               >
                 Login
               </button>
             ) : (
               <div className="flex items-center gap-3">
                 <input
                   ref={avatarInputRef}
                   type="file"
                   accept="image/*"
                   className="hidden"
                   onChange={(e) => onAvatarFile(e.target.files?.[0] || null)}
                 />
                 <button
                   type="button"
                   onClick={onPickAvatar}
                   className="relative w-8 h-8 rounded-full border border-mustard-500 overflow-hidden hover:opacity-90 transition-opacity"
                   title={isUploadingAvatar ? 'Uploading…' : 'Change avatar'}
                   disabled={isUploadingAvatar}
                 >
                   {avatarUrl ? (
                     <img src={avatarUrl} alt="User" className="w-full h-full object-cover" />
                   ) : (
                     <div className="w-full h-full bg-black/30 flex items-center justify-center text-mustard-500">
                       <AudioWaveform className="w-4 h-4" />
                     </div>
                   )}
                   <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-mustard-500 text-black flex items-center justify-center border border-black/40">
                     <Camera size={10} />
                   </div>
                 </button>
                 <button 
                    onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
                    className={`text-xs ${iconColorClass}`}
                 >
                   LOGOUT
                 </button>
               </div>
             )}
          </div>

          {/* Mobile menu button */}
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`inline-flex items-center justify-center p-2 rounded-md focus:outline-none ${iconColorClass}`}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className={`md:hidden absolute w-full top-full left-0 border-t ${isDarkMode ? 'glass-panel border-gray-800' : 'bg-white border-gray-200 shadow-lg'}`}>
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
             {isAdmin && (
                <button onClick={() => { onOpenAdmin(); setIsOpen(false); }} className="block w-full text-left px-3 py-2 text-base font-bold text-mustard-500 bg-mustard-500/10 mb-2 rounded">
                  ADMIN DASHBOARD
                </button>
             )}
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => scrollToSection(link.id)}
                className={`block w-full text-left px-3 py-2 text-base font-medium font-display uppercase tracking-wider bg-transparent border-none ${isDarkMode ? 'text-gray-300 hover:text-mustard-500' : 'text-dark-900 hover:text-mustard-600'}`}
              >
                {link.name}
              </button>
            ))}
             <div className={`flex items-center justify-between px-3 py-4 border-t mt-4 ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <button onClick={toggleTheme} className={isDarkMode ? 'text-gray-300' : 'text-dark-900'}>
                    {isDarkMode ? "Light Mode" : "Dark Mode"}
                </button>
                {!isAuthenticated ? (
                   <button onClick={() => loginWithPopup()} className="text-mustard-500 font-bold">LOGIN</button>
                ) : (
                   <button onClick={() => logout()} className="text-red-500">LOGOUT</button>
                )}
             </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;