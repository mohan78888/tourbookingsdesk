"use client";

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { authService } from '../services/authService';
import { CURRENCIES, getSavedCurrency, getExchangeRates, CurrencyOption } from '../lib/currency';

interface NavbarProps {
  onLoginClick: () => void;
  onLogoClick: () => void;
  onSupportClick: () => void;
  onOffersClick: () => void;
  activeView?: string;
  darkMode: boolean;
  toggleDarkMode: () => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
}

type MobileCategory = 'flights' | 'packages';

const Navbar: React.FC<NavbarProps> = ({ 
  onLoginClick, 
  onLogoClick, 
  onSupportClick, 
  onOffersClick, 
  activeView,
  darkMode,
  toggleDarkMode,
  isSidebarCollapsed = false,
  onToggleSidebar
}) => {
  const [user, setUser] = useState<any>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyOption>(CURRENCIES[0]);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hideMobileCategoryStrip, setHideMobileCategoryStrip] = useState(false);

  const currencyRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Sync saved currency after mount to prevent SSR hydration mismatch
    setSelectedCurrency(getSavedCurrency());

    const handleCurrencyEvent = (e: Event) => {
      const customEvt = e as CustomEvent<CurrencyOption>;
      if (customEvt.detail) {
        setSelectedCurrency(customEvt.detail);
      } else {
        setSelectedCurrency(getSavedCurrency());
      }
    };
    window.addEventListener('currency_change', handleCurrencyEvent);

    // Fetch live rates from CurrencyFreaks via backend on load
    getExchangeRates();

    const handleOutsideClick = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setShowCurrencyMenu(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      window.removeEventListener('currency_change', handleCurrencyEvent);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const handleSelectCurrency = (curr: CurrencyOption) => {
    setSelectedCurrency(curr);
    setShowCurrencyMenu(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('preferred_currency', curr.code);
      localStorage.setItem('preferred_currency_symbol', curr.symbol);
      window.dispatchEvent(new CustomEvent('currency_change', { detail: curr }));
    }
  };

  useEffect(() => {
    // Check HttpOnly cookie session and keep Navbar synced with auth changes
    const checkUser = async () => {
      const profileData = await authService.getProfile();
      if (profileData && profileData.user) {
        setUser(profileData.user);
      }
    };
    checkUser();

    const handleAuthChange = (e: Event) => {
      const customEvt = e as CustomEvent<any>;
      setUser(customEvt.detail ?? null);
      setShowUserMenu(false);
    };
    window.addEventListener('auth_change', handleAuthChange);
    return () => window.removeEventListener('auth_change', handleAuthChange);
  }, []);

  const lastScrollYRef = useRef(typeof window !== 'undefined' ? window.scrollY : 0);
  const stripHiddenRef = useRef(false);
  const scrollLockUntilRef = useRef(0);
  const rafScrollRef = useRef<number | null>(null);

  const getMobileActiveCategory = (): MobileCategory => {
    if (activeView === 'offers') return 'packages';
    if (activeView === 'home' || activeView === 'details') return 'flights';
    return 'flights';
  };

  useEffect(() => {
    const setStripHidden = (next: boolean) => {
      if (stripHiddenRef.current === next) return;
      stripHiddenRef.current = next;
      setHideMobileCategoryStrip(next);
      scrollLockUntilRef.current = Date.now() + 380;
    };

    const runScroll = () => {
      rafScrollRef.current = null;
      const now = Date.now();
      const currentScrollY = window.scrollY;
      const isMobile = window.innerWidth < 1024;

      setIsScrolled(currentScrollY > 20);

      if (now < scrollLockUntilRef.current) {
        lastScrollYRef.current = currentScrollY;
        return;
      }

      if (!isMobile) {
        if (stripHiddenRef.current) setStripHidden(false);
        lastScrollYRef.current = currentScrollY;
        return;
      }

      const delta = currentScrollY - lastScrollYRef.current;
      const absDelta = Math.abs(delta);

      if (absDelta < 14) {
        lastScrollYRef.current = currentScrollY;
        return;
      }

      const scrollingDown = delta > 0;

      if (currentScrollY <= 48) {
        if (stripHiddenRef.current) setStripHidden(false);
      } else if (scrollingDown && currentScrollY > 96) {
        if (!stripHiddenRef.current) setStripHidden(true);
      } else if (!scrollingDown) {
        if (stripHiddenRef.current) setStripHidden(false);
      }

      lastScrollYRef.current = currentScrollY;
    };

    const handleScroll = () => {
      if (rafScrollRef.current != null) return;
      rafScrollRef.current = window.requestAnimationFrame(runScroll);
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setStripHidden(false);
      }
      lastScrollYRef.current = window.scrollY;
    };

    lastScrollYRef.current = window.scrollY;
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    runScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (rafScrollRef.current != null) {
        window.cancelAnimationFrame(rafScrollRef.current);
        rafScrollRef.current = null;
      }
    };
  }, []);

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setShowUserMenu(false);
  };

  const isTripHeader = activeView === 'flights' || activeView === 'daily-deals';

  return (
    <nav 
      className={`z-50 transition-all duration-300 ${
        isTripHeader 
          ? 'absolute top-0 left-0 right-0 bg-linear-to-b from-[#1F1416]/90 via-[#1F1416]/55 to-transparent text-white border-b border-white/10 shadow-sm'
          : 'sticky top-0 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-sm'
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between h-13.5 sm:h-15.5 relative">
        
        {/* Left: Logo */}
        <div className="flex items-center gap-3 sm:gap-5 lg:gap-7 min-w-0">
          {/* Logo */}
          <div 
            className="flex items-center cursor-pointer group shrink-0 min-w-0"
            onClick={onLogoClick}
          >
            <div className="flex items-center justify-center transition-all duration-300 group-hover:scale-105 shrink-0">
              <Image 
                src={isTripHeader || darkMode ? '/tourbookingsdesk-light.png' : '/tourbookingsdesk-ts.png'}
                alt="tourbookingsdesk logo" 
                width={183}
                height={50}
                priority
                className="object-contain h-6 sm:h-7 md:h-8 w-auto"
              />
            </div>
          </div>

        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 md:gap-4 lg:gap-5 shrink-0">
          
          {/* App Link */}
          <div className={`hidden md:flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
            isTripHeader ? 'text-white hover:text-amber-300' : 'text-slate-700 dark:text-slate-200 hover:text-blue-600'
          }`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <span>App</span>
          </div>

          {/* Multi-Currency Dropdown Pill (Default USD) */}
          <div className="relative" ref={currencyRef}>
            <button
              type="button"
              onClick={() => setShowCurrencyMenu(!showCurrencyMenu)}
              className={`flex items-center gap-1 sm:gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg transition-all text-[11px] sm:text-xs font-bold cursor-pointer border ${
                isTripHeader
                  ? 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  : 'bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200/80 dark:hover:bg-slate-700'
              }`}
              title="Select Currency"
            >
              <span className="text-xs sm:text-sm">{selectedCurrency.flag}</span>
              <span className="opacity-40 hidden sm:inline">|</span>
              <span className="font-black tracking-tight">{selectedCurrency.code}</span>
              <svg className={`w-2.5 h-2.5 sm:w-3 sm:h-3 transition-transform ${showCurrencyMenu ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Currency Menu Dropdown */}
            {showCurrencyMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 sm:w-52 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Select Currency
                </div>
                <div className="max-h-60 overflow-y-auto">
                  {CURRENCIES.map((curr) => (
                    <button
                      key={curr.code}
                      type="button"
                      onClick={() => handleSelectCurrency(curr)}
                      className={`w-full px-3 py-2 flex items-center justify-between text-xs font-bold transition-colors cursor-pointer text-left ${
                        selectedCurrency.code === curr.code
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm sm:text-base">{curr.flag}</span>
                        <span>{curr.name}</span>
                      </div>
                      <span className="font-extrabold text-slate-400 dark:text-slate-500">{curr.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Support Link */}
          <button 
            onClick={onSupportClick}
            className={`hidden md:inline-block text-xs font-bold transition-all cursor-pointer ${
              isTripHeader ? 'text-white hover:text-amber-300' : 'text-slate-700 dark:text-slate-200 hover:text-blue-600'
            }`}
          >
            Customer support
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className={`p-1 sm:p-2 rounded-lg sm:rounded-xl transition-all active:scale-95 cursor-pointer shrink-0 ${
              isTripHeader
                ? 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
            aria-label="Toggle Theme"
          >
            {darkMode ? (
              <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 3v1m0 16v1m9-9h1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z"></path></svg>
            ) : (
              <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
            )}
          </button>

          {/* Custom Sign In / Account Dropdown */}
          <div className="relative shrink-0" ref={userMenuRef}>
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-blue-600 text-white font-extrabold text-[11px] sm:text-xs shadow-md hover:bg-blue-700 transition-all cursor-pointer"
                >
                  <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white text-blue-600 font-black flex items-center justify-center text-[10px] sm:text-xs">
                    {(user.firstName || user.name || 'U').charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden min-[380px]:inline">{user.firstName || user.name || 'Account'}</span>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-2 z-50">
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user.name || `${user.firstName} ${user.lastName}`}</p>
                      <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 mt-1 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button 
                type="button"
                onClick={onLoginClick}
                className={`${
                  isTripHeader 
                    ? 'bg-gold-gradient hover:opacity-95 text-[#1C1917] font-extrabold text-[11px] sm:text-xs px-2.5 py-1 sm:px-4 sm:py-2 rounded-lg shadow-md transition-all active:scale-95 cursor-pointer whitespace-nowrap'
                    : 'bg-gold-gradient hover:opacity-95 text-[#1C1917] font-extrabold text-[11px] sm:text-xs px-2.5 py-1 sm:px-4 sm:py-2 rounded-lg transition-all active:scale-95 cursor-pointer shadow-sm whitespace-nowrap'
                }`}
              >
                <span className="sm:hidden">Sign In</span>
                <span className="hidden sm:inline">Sign In / Register</span>
              </button>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
