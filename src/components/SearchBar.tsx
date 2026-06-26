/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Star, Sparkles, Loader2, X, Compass } from 'lucide-react';
import { GeocodingResult, FavoriteCity } from '../types';

function convertToGeocoding(loc: any): GeocodingResult {
  return {
    id: typeof loc.id === 'number' ? loc.id : (typeof loc.id === 'string' ? parseFloat(loc.id.replace('_', '')) : Math.floor(Math.random() * 1000000)),
    name: loc.name,
    latitude: loc.latitude,
    longitude: loc.longitude,
    country: loc.country,
    country_code: loc.country_code,
    admin1: loc.admin1,
    timezone: loc.timezone
  };
}

interface SearchBarProps {
  onSelectCity: (city: GeocodingResult) => void;
  favorites: FavoriteCity[];
  onToggleFavorite: (city: GeocodingResult | FavoriteCity) => void;
  currentCity: GeocodingResult | null;
  isLoadingWeather: boolean;
}

export function SearchBar({
  onSelectCity,
  favorites,
  onToggleFavorite,
  currentCity,
  isLoadingWeather,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Quick preset locations to bootstrap the user experience
  const defaultPresets = [
    { name: 'Tokyo', latitude: 35.6895, longitude: 139.6917, country: 'Japan', country_code: 'JP' },
    { name: 'London', latitude: 51.5074, longitude: -0.1278, country: 'United Kingdom', country_code: 'GB' },
    { name: 'New York', latitude: 40.7128, longitude: -74.0060, country: 'United States', country_code: 'US' },
    { name: 'Paris', latitude: 48.8566, longitude: 2.3522, country: 'France', country_code: 'FR' },
    { name: 'Sydney', latitude: -33.8688, longitude: 151.2093, country: 'Australia', country_code: 'AU' },
  ];

  // Handle outside click to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Geocoding live-search with debounce
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setError(null);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      setError(null);
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`
        );
        if (!response.ok) {
          throw new Error('Failed to connect to location services.');
        }
        const data = await response.json();
        if (data.results && data.results.length > 0) {
          setSuggestions(data.results);
          setShowDropdown(true);
        } else {
          setSuggestions([]);
          setError('City not found. Check spelling or try a region.');
          setShowDropdown(true);
        }
      } catch (err: any) {
        console.error(err);
        setError('Connection error. Please try again.');
        setShowDropdown(true);
      } finally {
        setIsSearching(false);
      }
    }, 450);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelectSuggestion = (city: GeocodingResult) => {
    onSelectCity(city);
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
    setError(null);
  };

  const isCurrentFavorite = currentCity
    ? favorites.some((fav) => fav.latitude.toFixed(3) === currentCity.latitude.toFixed(3) && fav.longitude.toFixed(3) === currentCity.longitude.toFixed(3))
    : false;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-4" id="weather-search-container">
      {/* Search Input Container */}
      <div className="relative" ref={dropdownRef}>
        <div className="relative flex items-center">
          <div className="absolute left-4 text-slate-400">
            {isSearching ? (
              <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
            ) : (
              <Search className="h-5 w-5 text-slate-400" />
            )}
          </div>
          <input
            type="text"
            id="city-search-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            placeholder="Search city, region, or territory (e.g., San Francisco, Berlin, Tokyo)..."
            className="w-full pl-12 pr-20 py-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-white placeholder-slate-500 transition-all duration-300 font-sans text-base"
          />

          {/* Quick-action Clear & Favorite */}
          <div className="absolute right-4 flex items-center space-x-2">
            {query && (
              <button
                onClick={() => {
                  setQuery('');
                  setSuggestions([]);
                  setError(null);
                }}
                className="p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition"
                title="Clear input"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {currentCity && (
              <button
                onClick={() => onToggleFavorite(currentCity)}
                className={`p-2 rounded-xl transition-all duration-300 ${
                  isCurrentFavorite
                    ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 hover:scale-105 font-bold'
                    : 'bg-white/5 border border-white/10 text-slate-400 hover:text-amber-500 hover:bg-white/10'
                }`}
                title={isCurrentFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Star className={`h-4 w-4 ${isCurrentFavorite ? 'fill-current text-slate-950' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* Dropdown Suggestions */}
        {showDropdown && (query.trim().length >= 2 || suggestions.length > 0) && (
          <div className="absolute z-50 w-full mt-2 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden divide-y divide-white/5 max-h-80 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
            {error ? (
              <div className="p-4 text-center text-slate-400 flex flex-col items-center space-y-2">
                <Compass className="h-8 w-8 text-slate-600 animate-pulse" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            ) : suggestions.length > 0 ? (
              suggestions.map((city) => (
                <button
                  key={city.id}
                  onClick={() => handleSelectSuggestion(city)}
                  className="w-full px-5 py-3.5 text-left flex items-center justify-between hover:bg-white/5 transition duration-150 group"
                >
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-4 w-4 text-slate-500 group-hover:text-blue-400 transition" />
                    <div>
                      <span className="font-semibold text-slate-200 text-sm group-hover:text-blue-400 transition">
                        {city.name}
                      </span>
                      {city.admin1 && (
                        <span className="text-xs text-slate-400 ml-1.5">
                          • {city.admin1}
                        </span>
                      )}
                      {city.country && (
                        <span className="text-xs font-medium text-slate-400 ml-1.5">
                          ({city.country})
                        </span>
                      )}
                    </div>
                  </div>
                  {city.country_code && (
                    <span className="text-xs bg-white/5 text-slate-300 font-mono px-2 py-0.5 rounded uppercase border border-white/5 group-hover:bg-blue-500/20 group-hover:text-blue-300 transition">
                      {city.country_code}
                    </span>
                  )}
                </button>
              ))
            ) : isSearching ? (
              <div className="p-5 text-center text-slate-500 flex items-center justify-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
                <span className="text-xs font-medium">Querying Geocoding Database...</span>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* Favorites & Quick Presets Strip */}
      <div className="flex items-center space-x-2 overflow-x-auto py-1 no-scrollbar text-xs">
        <span className="text-slate-400 font-medium shrink-0 flex items-center mr-1 uppercase font-mono tracking-wider">
          <Sparkles className="h-3.5 w-3.5 text-blue-400 mr-1.5" />
          Quick Locations:
        </span>

        {/* Dynamic Favorites list */}
        {favorites.length > 0 ? (
          favorites.map((fav) => (
            <button
              key={fav.id}
              onClick={() => onSelectCity(convertToGeocoding(fav))}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-white/5 border border-white/10 text-slate-200 hover:text-blue-400 rounded-full hover:bg-white/10 hover:border-blue-500/30 shadow-sm transition shrink-0 font-medium font-sans"
            >
              <Star className="h-3 w-3 text-amber-400 fill-amber-400 shrink-0" />
              <span>{fav.name}</span>
              <span className="text-[9px] text-slate-400 font-mono">({fav.country_code || 'INTL'})</span>
            </button>
          ))
        ) : (
          /* fallback presets */
          defaultPresets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => onSelectCity(convertToGeocoding(preset))}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-white/5 border border-white/10 text-slate-200 hover:text-blue-400 rounded-full hover:bg-white/10 hover:border-blue-500/30 shadow-sm transition shrink-0 font-sans"
            >
              <MapPin className="h-3 w-3 text-slate-400" />
              <span>{preset.name}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
