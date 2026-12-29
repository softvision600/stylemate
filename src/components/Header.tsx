import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppPage } from '../types/stylemate';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage, hash?: string) => void;
}

export function Header({ currentPage, onNavigate }: HeaderProps) {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isMarketing = currentPage === 'landing' || currentPage === 'login';

  const handleLink = (page: AppPage, hash?: string) => {
    setMobileOpen(false);
    onNavigate(page, hash);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFF9F0]/95 backdrop-blur-sm border-b-[2.5px] border-[#24243A]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleLink(user ? 'dashboard' : 'landing')}
          className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#24243A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#24243A] cursor-pointer"
        >
          STYLEMATE AI
        </button>

        {/* Zone 2: 4-5 single-line text nav links */}
        {isMarketing && !user ? (
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#24243A]/85" aria-label="Primary">
            <button
              type="button"
              onClick={() => handleLink('landing', 'home')}
              className="whitespace-nowrap shrink-0 hover:text-[#24243A] hover:underline decoration-2 decoration-[#FF6B81] underline-offset-4 transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleLink('landing', 'how-it-works')}
              className="whitespace-nowrap shrink-0 hover:text-[#24243A] hover:underline decoration-2 decoration-[#63C5DA] underline-offset-4 transition-colors cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleLink('landing', 'features')}
              className="whitespace-nowrap shrink-0 hover:text-[#24243A] hover:underline decoration-2 decoration-[#B8A1FF] underline-offset-4 transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => handleLink('landing', 'about')}
              className="whitespace-nowrap shrink-0 hover:text-[#24243A] hover:underline decoration-2 decoration-[#8CECCB] underline-offset-4 transition-colors cursor-pointer"
            >
              About
            </button>
          </nav>
        ) : (
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#24243A]/85" aria-label="Workspace">
            <button
              type="button"
              onClick={() => handleLink('dashboard')}
              className={`whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 decoration-[3px] transition-colors ${
                currentPage === 'dashboard'
                  ? 'text-[#24243A] underline decoration-[#FFE45E]'
                  : 'hover:text-[#24243A] hover:underline decoration-[#FFE45E]'
              }`}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => handleLink('analyze')}
              className={`whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 decoration-[3px] transition-colors ${
                currentPage === 'analyze'
                  ? 'text-[#24243A] underline decoration-[#FF6B81]'
                  : 'hover:text-[#24243A] hover:underline decoration-[#FF6B81]'
              }`}
            >
              Style Studio
            </button>
            <button
              type="button"
              onClick={() => handleLink('wardrobe')}
              className={`whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 decoration-[3px] transition-colors ${
                currentPage === 'wardrobe' || currentPage === 'results'
                  ? 'text-[#24243A] underline decoration-[#63C5DA]'
                  : 'hover:text-[#24243A] hover:underline decoration-[#63C5DA]'
              }`}
            >
              My Wardrobe
            </button>
            <button
              type="button"
              onClick={() => handleLink('profile')}
              className={`whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 decoration-[3px] transition-colors ${
                currentPage === 'profile'
                  ? 'text-[#24243A] underline decoration-[#B8A1FF]'
                  : 'hover:text-[#24243A] hover:underline decoration-[#B8A1FF]'
              }`}
            >
              Profile
            </button>
          </nav>
        )}

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleLink('analyze')}
              className="hidden sm:inline-flex items-center justify-center memphis-btn bg-[#FFE45E] text-[#24243A] text-sm font-bold px-5 py-2 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              Analyze Photo
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleLink('login')}
              className="hidden sm:inline-flex items-center justify-center memphis-btn bg-[#FFE45E] text-[#24243A] text-sm font-bold px-5 py-2 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg border-2 border-[#24243A] bg-white text-[#24243A] cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t-[2.5px] border-[#24243A] bg-[#FFF9F0] px-5 py-4 space-y-2">
          {isMarketing && !user ? (
            <>
              <button
                type="button"
                onClick={() => handleLink('landing', 'home')}
                className="block w-full text-left py-2.5 px-3 rounded-lg font-semibold hover:bg-[#FFE45E]/40"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => handleLink('landing', 'how-it-works')}
                className="block w-full text-left py-2.5 px-3 rounded-lg font-semibold hover:bg-[#63C5DA]/30"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => handleLink('landing', 'features')}
                className="block w-full text-left py-2.5 px-3 rounded-lg font-semibold hover:bg-[#B8A1FF]/30"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => handleLink('landing', 'about')}
                className="block w-full text-left py-2.5 px-3 rounded-lg font-semibold hover:bg-[#8CECCB]/40"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => handleLink('login')}
                className="mt-2 w-full memphis-btn bg-[#FFE45E] text-[#24243A] font-bold py-2.5 rounded-xl"
              >
                Sign In with Google
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleLink('dashboard')}
                className="block w-full text-left py-2.5 px-3 rounded-lg font-semibold hover:bg-[#FFE45E]/40"
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => handleLink('analyze')}
                className="block w-full text-left py-2.5 px-3 rounded-lg font-semibold hover:bg-[#FF6B81]/25"
              >
                Style Studio
              </button>
              <button
                type="button"
                onClick={() => handleLink('wardrobe')}
                className="block w-full text-left py-2.5 px-3 rounded-lg font-semibold hover:bg-[#63C5DA]/30"
              >
                My Wardrobe
              </button>
              <button
                type="button"
                onClick={() => handleLink('profile')}
                className="block w-full text-left py-2.5 px-3 rounded-lg font-semibold hover:bg-[#B8A1FF]/30"
              >
                Profile
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
