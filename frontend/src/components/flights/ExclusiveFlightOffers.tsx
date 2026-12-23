"use client";

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Tag, Plane } from 'lucide-react';
import { FLIGHT_OFFERS } from '../../constants/flightData';

export const ExclusiveFlightOffers: React.FC = () => {
  const [activeOfferTab, setActiveOfferTab] = useState<'All' | 'International' | 'Domestic' | 'Business' | 'Student'>("All");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const offerSliderRef = useRef<HTMLDivElement>(null);

  const handleScrollLeft = () => {
    if (offerSliderRef.current) {
      offerSliderRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const handleScrollRight = () => {
    if (offerSliderRef.current) {
      offerSliderRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 3000);
  };

  const filteredOffers = activeOfferTab === 'All'
    ? FLIGHT_OFFERS
    : FLIGHT_OFFERS.filter(o => o.category === activeOfferTab);

  return (
    <section className="py-6 sm:py-10 md:py-14 max-w-7xl mx-auto px-3 sm:px-6 md:px-8 border-b border-slate-200/60 dark:border-slate-800/60">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="text-left">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="text-lg sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white"
          >
            Exclusive Flight Offers & Coupon Codes
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
            className="mt-0.5 sm:mt-1 text-slate-600 dark:text-slate-400 text-[11px] sm:text-sm font-medium"
          >
            Save big on International and Domestic flight tickets with our promo codes.
          </motion.p>
        </div>

        {/* Slider Navigation Buttons */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <button
            onClick={handleScrollLeft}
            type="button"
            aria-label="Previous Offers"
            className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
          >
            <ArrowLeft className="w-5 h-5 text-slate-800 dark:text-white" />
          </button>
          <button
            onClick={handleScrollRight}
            type="button"
            aria-label="Next Offers"
            className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
          >
            <ArrowRight className="w-5 h-5 text-slate-800 dark:text-white" />
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-2 mb-4 sm:mb-6 scrollbar-none">
        {(['All', 'International', 'Domestic', 'Business', 'Student'] as const).map((tab) => (
          <motion.button
            key={tab}
            onClick={() => setActiveOfferTab(tab)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`px-3.5 py-1.5 sm:px-5 sm:py-2.5 rounded-lg sm:rounded-xl font-extrabold text-xs sm:text-sm transition-all duration-200 shrink-0 relative ${
              activeOfferTab === tab
                ? "bg-[#E8A11A] text-slate-950 shadow-md shadow-[#E8A11A]/30 sm:scale-105 border sm:border-2 border-[#c88812] font-black"
                : "bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 font-bold"
            }`}
          >
            {tab}
          </motion.button>
        ))}
      </div>

      {/* 4-Column Portrait Offer Cards Slider (layout: top label -> centered headline -> tilted bottom pass) */}
      <div
        ref={offerSliderRef}
        className="flex items-stretch gap-3 sm:gap-5 overflow-x-auto pb-3 sm:pb-4 scrollbar-none snap-x snap-mandatory pt-1 px-0.5"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <AnimatePresence mode="popLayout">
          {filteredOffers.map((offer) => (
            <motion.div
              key={offer.id}
              layout
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: -10 }}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              onClick={() => handleCopyCode(offer.code)}
              className={`group w-[195px] sm:w-[280px] lg:w-[calc((100%-60px)/4)] shrink-0 snap-start relative rounded-2xl sm:rounded-3xl ${offer.bgClass} p-3.5 sm:p-5 shadow-sm border border-slate-200/80 overflow-hidden flex flex-col justify-between min-h-[225px] sm:min-h-[320px] hover:shadow-lg cursor-pointer`}
            >
              {/* Top: Category/Offer Badge */}
              <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                <span className="inline-flex items-center gap-1 sm:gap-1.5 text-slate-900 font-black text-[10px] sm:text-xs tracking-tight bg-white/75 backdrop-blur-xs px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg shadow-xs">
                  <Plane className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#B91C1C] rotate-45 shrink-0" />
                  {offer.badgeLabel}
                </span>
              </div>

              {/* Center: Headline & Validity */}
              <div className="text-center my-2.5 sm:my-4 px-0.5 sm:px-1">
                <h3 className="text-[#4C0519] font-black text-sm sm:text-xl leading-snug">
                  {offer.title}
                </h3>
                <p className="mt-1 sm:mt-1.5 text-slate-800/80 text-[11px] sm:text-sm font-semibold">
                  {offer.validity}
                </p>
              </div>

              {/* Bottom: Tilted Promo Pass Card (our Ruby + Gold theme) */}
              <div className="flex justify-center pt-1 sm:pt-2 pb-0.5 sm:pb-1">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopyCode(offer.code);
                  }}
                  className="w-[92%] sm:w-[88%] rounded-xl sm:rounded-2xl bg-[#1F1416] text-white px-3 py-2 sm:px-4 sm:py-3.5 shadow-xl border border-[#E8A11A]/35 -rotate-4 sm:-rotate-6 group-hover:rotate-0 transition-transform duration-300 text-left relative overflow-hidden"
                >
                  <div className="absolute -right-4 -top-4 w-16 h-16 rounded-full bg-[#B91C1C]/35 blur-md pointer-events-none" />
                  <div className="flex items-center justify-between text-[9px] sm:text-[10px] uppercase tracking-wider text-[#E8A11A] font-extrabold mb-1 sm:mb-1.5 relative z-10">
                    <span>{offer.category}</span>
                    <Tag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </div>
                  <div className="flex items-center justify-between gap-1.5 sm:gap-2 relative z-10">
                    <span className="font-mono font-black text-xs sm:text-base tracking-widest text-white">
                      {copiedCode === offer.code ? "COPIED" : offer.code}
                    </span>
                    <span className="text-[9px] sm:text-[10px] font-bold text-slate-300 whitespace-nowrap">
                      {copiedCode === offer.code ? "Done" : "Tap to copy"}
                    </span>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default ExclusiveFlightOffers;
