"use client";

import React from 'react';
import AirportAutocomplete from '../AirportAutocomplete';
import LocationSwapButton from '../common/LocationSwapButton';
import PassengerDropdown from '../common/PassengerDropdown';
import { Plane, MapPin, Calendar, Search } from 'lucide-react';

export interface FlightSearchFormState {
  from: string;
  to: string;
  departDate: string;
  returnDate: string;
  tripType: 'one-way' | 'round-trip' | 'multi-city';
  travelClass: 'Economy' | 'Premium Economy' | 'Business' | 'First Class';
  adults: number;
  children: number;
  infants: number;
}

interface FlightSearchFormProps {
  searchForm: FlightSearchFormState;
  onChange: (form: FlightSearchFormState) => void;
  activeQuickFilter: string;
  onQuickFilterChange: (filter: string) => void;
  onSwap: () => void;
  onSubmit: (e: React.FormEvent) => void;
  compact?: boolean;
}

export const FlightSearchForm: React.FC<FlightSearchFormProps> = ({
  searchForm,
  onChange,
  activeQuickFilter,
  onQuickFilterChange,
  onSwap,
  onSubmit,
  compact = false,
}) => {
  return (
    <div className={`relative z-20 -mt-7 mx-3 bg-white dark:bg-white shadow-2xl border border-slate-200 dark:border-slate-200 text-left ${
      compact ? 'rounded-xl sm:rounded-2xl p-2 sm:p-3' : 'rounded-2xl sm:rounded-[28px] p-2.5 sm:p-4.5'
    }`}>
      <form onSubmit={onSubmit} className={compact ? "space-y-1.5 sm:space-y-2" : "space-y-2 sm:space-y-3"}>

        {/* TOP CONTROLS: Trip Type Toggle, Travel Class */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 pb-1.5 sm:pb-2 border-b border-slate-200 dark:border-slate-200">
          {/* Trip Type Toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-100 border border-slate-200 p-0.5 sm:p-1 rounded-lg sm:rounded-xl min-w-0">
            {(['one-way', 'round-trip', 'multi-city'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => onChange({ ...searchForm, tripType: type })}
                className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-extrabold capitalize whitespace-nowrap transition-all cursor-pointer ${searchForm.tripType === type
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "text-slate-600 dark:text-slate-700"
                  }`}
              >
                {type.replace('-', ' ')}
              </button>
            ))}
          </div>

          {/* Travel Class Selector */}
          <select
            value={searchForm.travelClass}
            onChange={(e) => onChange({ ...searchForm, travelClass: e.target.value as any })}
            className="px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-lg sm:rounded-xl bg-white dark:bg-white border border-slate-300 dark:border-slate-300 text-[10px] sm:text-xs font-extrabold text-slate-700 dark:text-slate-800 focus:outline-none focus:border-blue-600 cursor-pointer shrink-0"
          >
            <option value="Economy">Economy</option>
            <option value="Premium Economy">Premium</option>
            <option value="Business">Business</option>
            <option value="First Class">First</option>
          </select>
        </div>

        {/* SEARCH FIELDS */}
        <div className="space-y-1.5 sm:space-y-2.5">

          {/* From / Origin Field */}
          <div className="flex items-center gap-2 sm:gap-2.5 px-2.5 py-2 sm:p-3 rounded-xl sm:rounded-2xl bg-white dark:bg-white border sm:border-2 border-slate-300 dark:border-slate-300 focus-within:border-blue-600 dark:focus-within:border-blue-500 transition-colors shadow-xs">
            <Plane className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 shrink-0 rotate-45" />
            <div className="min-w-0 flex-1">
              <label className="block text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-500 leading-none mb-0.5">From / Origin</label>
              <AirportAutocomplete
                name="from"
                placeholder="Select Departure City (e.g. YYZ, DEL)"
                value={searchForm.from}
                onChange={(code) => onChange({ ...searchForm, from: code })}
                flat={true}
              />
            </div>
          </div>

          {/* Swap Button Divider */}
          <LocationSwapButton onSwap={onSwap} ariaLabel="Swap Airports" />

          {/* To / Destination Field */}
          <div className="flex items-center gap-2 sm:gap-2.5 px-2.5 py-2 sm:p-3 rounded-xl sm:rounded-2xl bg-white dark:bg-white border sm:border-2 border-slate-300 dark:border-slate-300 focus-within:border-blue-600 dark:focus-within:border-blue-500 transition-colors shadow-xs">
            <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 shrink-0" />
            <div className="min-w-0 flex-1">
              <label className="block text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-500 leading-none mb-0.5">To / Destination</label>
              <AirportAutocomplete
                name="to"
                placeholder="Select Arrival City (e.g. YVR, BOM)"
                value={searchForm.to}
                onChange={(code) => onChange({ ...searchForm, to: code })}
                flat={true}
              />
            </div>
          </div>

          {/* Date Fields Grid */}
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
            {/* Departure Date */}
            <div className="flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white dark:bg-white border sm:border-2 border-slate-300 dark:border-slate-300 focus-within:border-blue-600 dark:focus-within:border-blue-500 transition-colors shadow-xs">
              <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 shrink-0" />
              <div className="min-w-0 flex-1">
                <label className="block text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-500 leading-none mb-0.5">Departure</label>
                <input
                  type="date"
                  value={searchForm.departDate}
                  onChange={(e) => onChange({ ...searchForm, departDate: e.target.value })}
                  className="w-full bg-transparent font-bold text-slate-900 dark:text-slate-900 text-[11px] sm:text-xs focus:outline-none"
                />
              </div>
            </div>

            {/* Return Date */}
            <div className={`flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white dark:bg-white border sm:border-2 border-slate-300 dark:border-slate-300 focus-within:border-blue-600 dark:focus-within:border-blue-500 transition-colors shadow-xs ${searchForm.tripType === 'one-way' ? 'opacity-40 pointer-events-none' : ''}`}>
              <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 shrink-0" />
              <div className="min-w-0 flex-1">
                <label className="block text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-500 leading-none mb-0.5">Return</label>
                <input
                  type="date"
                  disabled={searchForm.tripType === 'one-way'}
                  value={searchForm.returnDate}
                  onChange={(e) => onChange({ ...searchForm, returnDate: e.target.value })}
                  className="w-full bg-transparent font-bold text-slate-900 dark:text-slate-900 text-[11px] sm:text-xs focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Passengers Stepper Row */}
          <PassengerDropdown
            adults={searchForm.adults}
            onAdultsChange={(val) => onChange({ ...searchForm, adults: val })}
          />

        </div>

        {/* Primary Search CTA Button */}
        <button
          type="submit"
          className="w-full py-2.5 sm:py-3.5 mt-1 sm:mt-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-black text-xs uppercase tracking-wider rounded-xl sm:rounded-2xl shadow-lg shadow-[#B91C1C]/25 flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
          <span>Search Flights</span>
        </button>

        {/* Quick Filter Chips */}
        <div className="mt-2 sm:mt-3 pt-2 sm:pt-2.5 border-t border-slate-200 dark:border-slate-200 flex items-center gap-1.5 overflow-x-auto sm:flex-wrap scrollbar-none">
          <span className="text-[9px] sm:text-[10px] font-extrabold text-slate-500 dark:text-slate-500 uppercase tracking-wider mr-0.5 shrink-0">Filter:</span>
          {["Non-Stop", "Student Discount", "Refundable", "Direct"].map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => onQuickFilterChange(filter)}
              className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${activeQuickFilter === filter
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-100 text-slate-600 dark:text-slate-700 border border-slate-200 dark:border-slate-300"
                }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </form>
    </div>
  );
};

export default FlightSearchForm;
