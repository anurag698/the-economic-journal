import React from 'react';
import { LogoIcon } from './icons/LogoIcon';
import { SearchIcon } from './icons/SearchIcon';
import { NewsletterIcon } from './icons/NewsletterIcon';
import { TrophyIcon } from './icons/TrophyIcon';
import type { UserProfile } from '../types';

interface HeaderProps {
  onSearch: (query: string) => void;
  onNavigate: (category: string) => void;
  onLogoClick: () => void;
  userProfile: UserProfile;
}

const navItems = ['Crypto', 'Finance', 'Technology', 'Global'];

export const Header: React.FC<HeaderProps> = ({ onSearch, onNavigate, onLogoClick, userProfile }) => {
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
      setSearchQuery('');
    }
  };
  
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, category: string) => {
      e.preventDefault();
      onNavigate(category);
  }
  
  const handleLogoClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      onLogoClick();
  }

  return (
    <header className="bg-onyx text-off-white sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo and Title */}
          <button onClick={handleLogoClick} className="flex items-center space-x-4 group">
            <LogoIcon className="h-8 w-8 text-vibrant-cyan" />
            <span className="font-serif text-2xl font-bold tracking-wider group-hover:text-vibrant-cyan transition-colors">
              The Economic Journal
            </span>
          </button>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navItems.map(item => (
                 <a key={item} href="#" onClick={(e) => handleNavClick(e, item)} className="hover:text-vibrant-cyan transition-colors font-semibold">{item}</a>
            ))}
          </nav>

          {/* Search, Profile and Actions */}
          <div className="flex items-center space-x-4">
            <form onSubmit={handleSearch} className="relative hidden sm:block">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search news..."
                className="bg-true-black border border-muted-gray/50 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-vibrant-cyan transition-all w-48 focus:w-64"
              />
              <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-gray">
                <SearchIcon />
              </button>
            </form>
            
            <div className="flex items-center space-x-2 bg-true-black px-3 py-2 rounded-full">
                <TrophyIcon className="h-5 w-5 text-vibrant-cyan"/>
                <div className="text-xs font-bold">
                    <span className="text-muted-gray">{userProfile.level.toUpperCase()}</span>
                    <span className="text-off-white ml-2">{userProfile.xp} XP</span>
                </div>
            </div>

            <button className="bg-vibrant-cyan text-true-black font-bold py-2 px-4 rounded-full hover:bg-opacity-80 transition-transform hover:scale-105 flex items-center space-x-2">
              <NewsletterIcon />
              <span className="hidden lg:inline">Subscribe</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};