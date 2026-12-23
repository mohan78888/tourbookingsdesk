"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { SearchParams } from '../types';
import AirportAutocomplete, { resolveIataCode } from './AirportAutocomplete';
import { Plane } from 'lucide-react';

interface HeroProps {
  onSearch: (params: SearchParams) => void;
  isLoading: boolean;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
}

type SearchTab = 'flights';

const HERO_SLIDER_IMAGES = [
  '/Images/hero/hero-1.webp',
  '/Images/hero/hero-2.webp',
  '/Images/hero/hero-3.webp',
  '/Images/hero/hero-4.webp',
  '/Images/hero/hero-5.webp',
  '/Images/hero/hero-6.webp',
];

const Hero: React.FC<HeroProps> = ({ onSearch, isLoading }) => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SearchTab>('flights');
  const [tripType, setTripType] = useState<'round' | 'oneway' | 'multicity'>('round');
  const [isDirectOnly, setIsDirectOnly] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [loadedIndices, setLoadedIndices] = useState<number[]>([0]);
  const tabsContainerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoadedIndices((prev) => {
      const nextIdx = (heroSlideIndex + 1) % HERO_SLIDER_IMAGES.length;
      if (prev.includes(heroSlideIndex) && prev.includes(nextIdx)) return prev;
      return Array.from(new Set([...prev, heroSlideIndex, nextIdx]));
    });
  }, [heroSlideIndex]);

  // Auto-scroll active tab into clear view on mobile screens
  useEffect(() => {
    if (tabsContainerRef.current && tabsContainerRef.current.scrollLeft !== 0) {
      tabsContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, [activeTab]);

  // Controlled Flight Form States - empty by default so user selects their own departure/arrival
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [departureDate, setDepartureDate] = useState(() => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    return today.toISOString().split('T')[0];
  });
  const [returnDate, setReturnDate] = useState(() => {
    const today = new Date();
    today.setDate(today.getDate() + 4);
    return today.toISOString().split('T')[0];
  });
  const [passengers, setPassengers] = useState(1);
  const [travelClass, setTravelClass] = useState('Economy');
  
  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleSwapAirports = () => {
    const temp = fromCity;
    setFromCity(toCity);
    setToCity(temp);
  };

  const getDateDisplay = (dateStr: string) => {
    if (!dateStr) return { day: '--', monthYear: '', weekday: 'Select Date' };
    const parts = dateStr.split('-');
    if (parts.length !== 3) return { day: dateStr, monthYear: '', weekday: '' };
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    if (isNaN(d.getTime())) return { day: dateStr, monthYear: '', weekday: '' };
    const day = d.getDate().toString();
    const month = d.toLocaleDateString('en-US', { month: 'short' });
    const year = d.getFullYear().toString().slice(-2);
    const weekday = d.toLocaleDateString('en-US', { weekday: 'long' });
    return { day, monthYear: `${month}'${year}`, weekday };
  };

  const handleDateContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const input = e.currentTarget.querySelector('input[type="date"]') as HTMLInputElement | null;
    if (input && typeof input.showPicker === 'function') {
      try {
        input.showPicker();
      } catch (err) {
        input.focus();
      }
    }
  };

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % HERO_SLIDER_IMAGES.length);
    }, 4500);
    return () => clearInterval(slideTimer);
  }, []);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleFlightSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsPending(true);

    if (tripType === 'multicity') {
      setToastMessage(
        'Multi-city flight booking is available exclusively through our 24/7 Phone Help Desk. Call now for unpublished offline multi-city deals!'
      );
      setIsPending(false);
      return;
    }

    const formData = new FormData(event.currentTarget);
    const rawFrom = (formData.get('from') as string || fromCity).trim();
    const rawTo = (formData.get('to') as string || toCity).trim();
    const from = resolveIataCode(rawFrom) || (rawFrom.length === 3 ? rawFrom.toUpperCase() : rawFrom);
    const to = resolveIataCode(rawTo) || (rawTo.length === 3 ? rawTo.toUpperCase() : rawTo);
    const date = (formData.get('date') as string) || departureDate;
    const finalReturnDate = tripType === 'oneway' ? '' : ((formData.get('returnDate') as string) || returnDate);
    const passCount = Number(formData.get('passengers')) || passengers;
    const travClass = (formData.get('travelClass') as string) || travelClass;

    if (!from || !to || !date) {
      setError('Please select both Departure and Arrival cities');
      setIsPending(false);
      return;
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(async () => {
      await onSearch({ from, to, date, returnDate: finalReturnDate, passengers: passCount, travelClass: travClass });
      setIsPending(false);
    }, 600); // 600ms debounce
  };

  const tabClass = (tabKey: SearchTab) => {
    const base = "flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-6 py-1.5 sm:py-2.5 text-[11px] sm:text-sm font-extrabold rounded-full transition-all duration-200 cursor-pointer select-none whitespace-nowrap shrink-0";
    if (activeTab === tabKey) {
      return `${base} bg-white text-slate-900 shadow-md`;
    }
    return `${base} text-white/90 hover:bg-white/10 hover:text-white`;
  };

  return (
    <div className="w-full px-2 sm:px-6 lg:px-8 pt-1 sm:pt-2 pb-6 md:pt-3 md:pb-10 flex flex-col">
      
      {/* 1. Blue Hero Banner Background (Mobile 195px / Tablet 220px / Desktop 270px) */}
      <div className="relative rounded-2xl sm:rounded-[32px] overflow-hidden bg-gradient-to-r from-[#4C0519] via-[#991B1B] to-[#B91C1C] min-h-[195px] sm:min-h-[220px] md:h-[270px] flex flex-col justify-start pt-4 sm:pt-6 md:pt-8 items-center text-center px-4 sm:px-8 select-none shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-[#F8FAFC] dark:border-slate-800/20 pb-10 sm:pb-0">
        
        {/* Auto-playing background image slider layer */}
        <div className="absolute inset-0 z-0 select-none overflow-hidden">
          {HERO_SLIDER_IMAGES.map((imgSrc, index) => {
            if (!loadedIndices.includes(index)) return null;
            return (
              <div
                key={imgSrc}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  index === heroSlideIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <Image 
                  src={imgSrc} 
                  alt="Luxury Travel Background" 
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </div>
            );
          })}
          {/* Subtle dark gradient overlay to improve text readability */}
          <div className="absolute inset-0 z-20 bg-gradient-to-b from-[#4C0519]/45 via-[#7F1D1D]/50 to-[#1F1416]/85"></div>
        </div>

        {/* Slide Indicator Dots (Hidden completely) */}
        <div className="hidden absolute top-3 right-3 sm:top-4 sm:right-6 z-30 items-center gap-1.5 bg-black/20 backdrop-blur-md px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-white/10">
          {HERO_SLIDER_IMAGES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setHeroSlideIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === heroSlideIndex ? 'w-4 sm:w-5 bg-[#E8A11A]' : 'w-1.5 bg-white/40 hover:bg-white/70'
              }`}
              aria-label={`Go to background slide ${idx + 1}`}
            />
          ))}
        </div>

        {/* Center content */}
        <div className="relative z-20 w-full flex flex-col items-center text-center">
          <h1 className="text-xl sm:text-2xl md:text-4xl font-bold mb-1.5 sm:mb-2 tracking-tight text-white drop-shadow-md">
            Your Trip Starts Here
          </h1>
          
          {/* Glassmorphism badges */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5">
            <span className="bg-white/10 backdrop-blur-md border border-white/20 px-2.5 py-0.5 sm:px-3.5 sm:py-1 rounded-full text-[10px] sm:text-xs md:text-sm font-extrabold text-white tracking-wide shadow-sm flex items-center gap-1.5">
              <span className="text-[#E8A11A] font-black">✔</span> Secure Payment
            </span>
            <span className="bg-white/10 backdrop-blur-md border border-white/20 px-2.5 py-0.5 sm:px-3.5 sm:py-1 rounded-full text-[10px] sm:text-xs md:text-sm font-extrabold text-white tracking-wide shadow-sm flex items-center gap-1.5">
              <span className="text-[#E8A11A] font-black">✔</span> Support in approx. 30s
            </span>
          </div>
        </div>

      </div>

      {/* 2. Floating Navigation & Overlapping Search Card (Balanced offset without clipping badges) */}
      <div className="relative z-20 w-[98%] sm:w-[92%] lg:w-[94%] max-w-5xl mx-auto flex flex-col items-center gap-1.5 sm:gap-2 -mt-6 sm:-mt-14 md:-mt-20">
        
        {/* Floating Dark Navy Navigation Bar */}
        <div 
          ref={tabsContainerRef}
          className="bg-[#4C0519]/95 backdrop-blur-md border border-white/15 p-1 rounded-full flex gap-1 items-center max-w-full overflow-x-auto select-none scrollbar-hide shadow-[0_8px_24px_rgba(15,23,42,0.12)] scroll-smooth snap-x snap-mandatory px-1.5"
        >
          <button 
            data-tab="flights"
            onClick={() => { setActiveTab('flights'); setError(null); }}
            className={tabClass('flights')}
          >
            <Plane className={`w-4 h-4 sm:w-[18px] sm:h-[18px] mr-1 shrink-0 ${activeTab === 'flights' ? 'text-[#E8A11A]' : 'text-white'}`} />
            <span>Flights</span>
          </button>
        </div>

        {/* Floating Search Card (Compact Mobile Padding & Height) */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-[30px] p-3.5 sm:p-6 w-full shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-[#F8FAFC] dark:border-slate-800">
          
          {error && (
            <div className="mb-3 sm:mb-4 p-2.5 sm:p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold rounded-xl">
              {error}
            </div>
          )}

          {/* FLIGHTS SEARCH FORM */}
          {activeTab === 'flights' && (
            <form onSubmit={handleFlightSubmit} className="flex flex-col">
              {/* Top Options Bar: Radio choices & Book Domestic/International Flights text */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5 px-1 select-none">
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  {/* One Way Radio Option */}
                  <label
                    onClick={() => { setTripType('oneway'); setReturnDate(''); }}
                    className="flex items-center gap-2 cursor-pointer text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                      tripType === 'oneway' ? 'border-blue-600 bg-white dark:bg-slate-900' : 'border-slate-400 dark:border-slate-600'
                    }`}>
                      {tripType === 'oneway' && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                    </span>
                    <span>One Way</span>
                  </label>

                  {/* Round Trip Active Badge Option */}
                  <label
                    onClick={() => {
                      setTripType('round');
                      if (!returnDate) {
                        const d = new Date(departureDate || Date.now());
                        d.setDate(d.getDate() + 3);
                        setReturnDate(d.toISOString().split('T')[0]);
                      }
                    }}
                    className={`flex items-center gap-1.5 cursor-pointer text-xs sm:text-sm font-bold px-3 py-1 rounded-full transition-all ${
                      tripType === 'round'
                        ? 'bg-[#FEE2E2] text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shadow-2xs'
                        : 'text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400'
                    }`}
                  >
                    {tripType === 'round' ? (
                      <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-black shrink-0">✔</span>
                    ) : (
                      <span className="w-4 h-4 rounded-full border-2 border-slate-400 dark:border-slate-600" />
                    )}
                    <span>Round Trip</span>
                  </label>

                  {/* Multi City Radio Option */}
                  <label
                    onClick={() => setTripType('multicity')}
                    className="flex items-center gap-2 cursor-pointer text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                      tripType === 'multicity' ? 'border-blue-600 bg-white dark:bg-slate-900' : 'border-slate-400 dark:border-slate-600'
                    }`}>
                      {tripType === 'multicity' && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                    </span>
                    <span>Multi City</span>
                  </label>
                </div>

                {/* Right text & Direct Flight Toggle */}
                <div className="flex items-center gap-4">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 hidden md:inline">
                    Book International and Domestic Flights
                  </span>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    <input
                      type="checkbox"
                      checked={isDirectOnly}
                      onChange={(e) => setIsDirectOnly(e.target.checked)}
                      className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700 cursor-pointer"
                    />
                    <span>Direct</span>
                  </label>
                </div>
              </div>

              {/* Main Search Grid Card with Big City Typography and Dark Visible Dividers */}
              <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 divide-y sm:divide-y-0 lg:divide-x divide-slate-300 dark:divide-slate-700 relative">
                
                {/* Column 1: From */}
                <div className="lg:col-span-3 p-3.5 sm:p-4 relative group cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 rounded-t-2xl sm:rounded-tl-2xl lg:rounded-l-2xl sm:rounded-tr-none transition-colors">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1">From</span>
                  <AirportAutocomplete
                    name="from"
                    placeholder="Select Departure City"
                    value={fromCity}
                    onChange={(code, apt) => setFromCity(apt ? `${apt.city} (${apt.code})` : code)}
                    variant="mmt"
                    required={true}
                  />

                  {/* Floating Center Swap Button between From & To */}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleSwapAirports(); }}
                    title="Swap Departure and Destination"
                    className="hidden lg:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-30 w-7 h-7 rounded-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 shadow-md hover:shadow-lg items-center justify-center text-blue-600 hover:text-blue-700 hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="text-xs font-bold leading-none">⇄</span>
                  </button>
                </div>

                {/* Column 2: To */}
                <div className="lg:col-span-3 p-3.5 sm:p-4 relative group cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1">To</span>
                  <AirportAutocomplete
                    name="to"
                    placeholder="Select Arrival City"
                    value={toCity}
                    onChange={(code, apt) => setToCity(apt ? `${apt.city} (${apt.code})` : code)}
                    variant="mmt"
                    required={true}
                  />
                </div>

                {/* Column 3: Departure Date */}
                {(() => {
                  const dep = getDateDisplay(departureDate);
                  return (
                    <div
                      onClick={handleDateContainerClick}
                      className="lg:col-span-2 p-3.5 sm:p-4 group cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors relative"
                    >
                      <div className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                        <span>Departure</span>
                        <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">{dep.day}</span>
                        <span className="text-sm sm:text-base font-bold text-slate-700 dark:text-slate-300">{dep.monthYear}</span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{dep.weekday}</p>
                      
                      {/* Hidden interactive date input overlay */}
                      <input
                        type="date"
                        name="date"
                        value={departureDate}
                        onChange={(e) => setDepartureDate(e.target.value)}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                        required
                      />
                    </div>
                  );
                })()}

                {/* Column 4: Return Date */}
                {(() => {
                  const isReturnActive = tripType === 'round' && returnDate;
                  const ret = getDateDisplay(returnDate);
                  return (
                    <div
                      onClick={handleDateContainerClick}
                      className="lg:col-span-2 p-3.5 sm:p-4 group cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors relative"
                    >
                      <div className="flex items-center justify-between gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                        <div className="flex items-center gap-1">
                          <span>Return</span>
                          <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                        {isReturnActive && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setTripType('oneway'); setReturnDate(''); }}
                            title="Remove Return"
                            className="relative z-20 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold"
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      {isReturnActive ? (
                        <>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">{ret.day}</span>
                            <span className="text-sm sm:text-base font-bold text-slate-700 dark:text-slate-300">{ret.monthYear}</span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{ret.weekday}</p>
                        </>
                      ) : (
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-bold mt-1.5 leading-snug">
                          Tap to add return date for bigger savings
                        </p>
                      )}

                      {/* Hidden interactive date input overlay */}
                      <input
                        type="date"
                        name="returnDate"
                        value={returnDate}
                        onChange={(e) => {
                          setReturnDate(e.target.value);
                          if (e.target.value) setTripType('round');
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                      />
                    </div>
                  );
                })()}

                {/* Column 5: Travellers & Cabin Class */}
                <div className="lg:col-span-2 p-3.5 sm:p-4 group hover:bg-slate-50/70 dark:hover:bg-slate-800/40 rounded-b-2xl sm:rounded-br-2xl lg:rounded-r-2xl sm:rounded-bl-none transition-colors relative">
                  <div className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    <span>Travellers & Class</span>
                    <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">{passengers}</span>
                    <span className="text-sm sm:text-base font-bold text-slate-700 dark:text-slate-300">{passengers > 1 ? 'Travellers' : 'Traveller'}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5 truncate">{travelClass} Class</p>

                  {/* Accessible native select overlay */}
                  <select
                    name="passengers"
                    value={passengers}
                    onChange={(e) => setPassengers(Number(e.target.value))}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                  >
                    <option value="1">1 Adult (Economy)</option>
                    <option value="2">2 Adults (Economy)</option>
                    <option value="3">3 Adults (Economy)</option>
                    <option value="4">4+ Adults (Economy)</option>
                  </select>
                </div>

              </div>

              {/* Centered Large Prominent Search Flights Button */}
              <div className="mt-4 sm:mt-5 flex justify-center">
                <button
                  type="submit"
                  disabled={isLoading || isPending}
                  className="bg-gradient-to-r from-orange-500 via-[#E8A11A] to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-black text-sm sm:text-base md:text-lg py-3 sm:py-3.5 px-10 sm:px-16 rounded-full uppercase tracking-wider shadow-lg hover:shadow-2xl active:scale-95 disabled:opacity-75 transition-all flex items-center justify-center gap-3 cursor-pointer"
                >
                  {(isLoading || isPending) ? (
                    <svg className="animate-spin h-6 w-6 text-slate-950" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <>
                      <svg className="w-5 h-5 text-slate-950 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <span>SEARCH FLIGHTS</span>
                    </>
                  )}
                </button>
              </div>

              <input type="hidden" name="travelClass" value={travelClass} />
            </form>
          )}

        </div>
      </div>

    </div>
  );
};

export default Hero;
