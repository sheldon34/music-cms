import React, { useState, useEffect } from 'react';
import { Menu, X, Sun, Moon, AudioWaveform } from 'lucide-react';

interface NavbarProps {
  toggleTheme: () => void;
  isDarkMode: boolean;
  artistName?: string;
}

const Navbar: React.FC<NavbarProps> = ({ toggleTheme, isDarkMode, artistName = 'DJ PIMPIM' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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

  const brandParts = artistName.trim().split(/\s+/);
  const brandLead = brandParts.length > 1 ? brandParts.slice(0, -1).join(' ') : '';
  const brandAccent = brandParts.length > 1 ? brandParts[brandParts.length - 1] : artistName;

  // Dynamic Styles based on Theme and Scroll
  const navBackgroundClass = scrolled
    ? isDarkMode
      ? 'glass-panel py-2 border-b border-white/10'
      : 'bg-white/95 backdrop-blur-md shadow-md py-2 border-b border-gray-200'
    : 'bg-transparent py-6';

  const textColorClass =
    scrolled && !isDarkMode
      ? 'text-dark-900 hover:text-mustard-600'
      : 'text-gray-300 hover:text-mustard-500';

  const logoColorClass = scrolled && !isDarkMode ? 'text-dark-900' : 'text-white';

  const iconColorClass =
    scrolled && !isDarkMode
      ? 'text-dark-900 hover:text-mustard-600'
      : 'text-gray-300 hover:text-mustard-500';

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${navBackgroundClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div
            className="flex-shrink-0 cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-1 border border-mustard-500 rounded ${
                  isDarkMode || !scrolled ? 'bg-black/20' : 'bg-mustard-500/10'
                } backdrop-blur-sm`}
              >
                <AudioWaveform className="text-mustard-500 w-6 h-6" />
              </div>
              <span className={`text-3xl font-display font-bold tracking-tighter transition-colors ${logoColorClass}`}>
                {brandLead ? `${brandLead} ` : ''}
                <span className="text-mustard-500">{brandAccent}</span>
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
            <button
              onClick={toggleTheme}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`transition-colors ${iconColorClass}`}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle navigation menu"
              className={`inline-flex items-center justify-center p-2 rounded-md focus:outline-none ${iconColorClass}`}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div
          className={`md:hidden absolute w-full top-full left-0 border-t ${
            isDarkMode ? 'glass-panel border-gray-800' : 'bg-white border-gray-200 shadow-lg'
          }`}
        >
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => scrollToSection(link.id)}
                className={`block w-full text-left px-3 py-2 text-base font-medium font-display uppercase tracking-wider bg-transparent border-none ${
                  isDarkMode ? 'text-gray-300 hover:text-mustard-500' : 'text-dark-900 hover:text-mustard-600'
                }`}
              >
                {link.name}
              </button>
            ))}
            <div
              className={`flex items-center justify-between px-3 py-4 border-t mt-4 ${
                isDarkMode ? 'border-gray-700' : 'border-gray-200'
              }`}
            >
              <button onClick={toggleTheme} className={isDarkMode ? 'text-gray-300' : 'text-dark-900'}>
                {isDarkMode ? 'Light Mode' : 'Dark Mode'}
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
