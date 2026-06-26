/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CloudSun, 
  MapPin, 
  AlertCircle, 
  Loader2, 
  RefreshCw, 
  Heart, 
  Github, 
  Database,
  CloudLightning,
  Sparkles,
  Info
} from 'lucide-react';

import { SearchBar } from './components/SearchBar';
import { WeatherDashboard } from './components/WeatherDashboard';
import { GeocodingResult, FavoriteCity, WeatherResponse } from './types';
import { getWeatherCondition } from './utils/weatherUtils';

const DEFAULT_CITY: GeocodingResult = {
  id: 5128581,
  name: 'New York',
  latitude: 40.71427,
  longitude: -74.00597,
  country: 'United States',
  country_code: 'US',
  admin1: 'New York',
  timezone: 'America/New_York'
};

export default function App() {
  const [selectedCity, setSelectedCity] = useState<GeocodingResult>(DEFAULT_CITY);
  const [weatherData, setWeatherData] = useState<WeatherResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<FavoriteCity[]>([]);

  // 1. Initial boot: Load favorites from LocalStorage
  useEffect(() => {
    const savedFavs = localStorage.getItem('weather_favorites');
    if (savedFavs) {
      try {
        setFavorites(JSON.parse(savedFavs));
      } catch (e) {
        console.error('Error reading weather favorites from localStorage', e);
      }
    }
  }, []);

  // 2. Fetch Weather Data for selected city
  const fetchWeather = async (city: GeocodingResult) => {
    setIsLoading(true);
    setError(null);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code&timezone=auto`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failure contacting the Open-Meteo Weather Forecast server.');
      }
      
      const data = (await response.json()) as WeatherResponse;
      if (!data.current) {
        throw new Error('Meteorological forecast block was returned empty.');
      }
      
      setWeatherData(data);
      setSelectedCity(city);
    } catch (err: any) {
      console.error('Error in fetchWeather:', err);
      setError(err.message || 'An unexpected error occurred while communicating with the weather database.');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch weather on city load
  useEffect(() => {
    fetchWeather(selectedCity);
  }, [selectedCity.latitude, selectedCity.longitude]);

  // 3. Toggle Favorites
  const handleToggleFavorite = (city: GeocodingResult | FavoriteCity) => {
    const isFav = favorites.some(
      (fav) => fav.latitude.toFixed(3) === city.latitude.toFixed(3) && fav.longitude.toFixed(3) === city.longitude.toFixed(3)
    );

    let updatedFavs: FavoriteCity[] = [];
    if (isFav) {
      updatedFavs = favorites.filter(
        (fav) => !(fav.latitude.toFixed(3) === city.latitude.toFixed(3) && fav.longitude.toFixed(3) === city.longitude.toFixed(3))
      );
    } else {
      const newFav: FavoriteCity = {
        id: `${city.latitude}_${city.longitude}`,
        name: city.name,
        country: city.country,
        admin1: city.admin1,
        latitude: city.latitude,
        longitude: city.longitude,
        timezone: city.timezone
      };
      updatedFavs = [...favorites, newFav];
    }

    setFavorites(updatedFavs);
    localStorage.setItem('weather_favorites', JSON.stringify(updatedFavs));
  };

  // Determine atmospheric styles based on current forecast status
  const condition = weatherData 
    ? getWeatherCondition(weatherData.current.weather_code, weatherData.current.is_day === 1)
    : null;

  // Render Skeleton Loader for elegant load phases
  const renderSkeleton = () => (
    <div className="space-y-6 animate-pulse w-full">
      {/* Search and Presets */}
      <div className="h-14 bg-white/5 border border-white/10 rounded-2xl w-full" />
      
      {/* Bento Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 h-80 bg-white/5 border border-white/10 rounded-3xl" />
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 bg-white/5 border border-white/10 rounded-2xl" />
          ))}
        </div>
      </div>

      {/* Intelligence & Activity Score Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-60 bg-white/5 border border-white/10 rounded-3xl" />
        <div className="h-60 bg-white/5 border border-white/10 rounded-3xl md:col-span-2" />
      </div>

      {/* Hour timeline & weekly list Skeleton */}
      <div className="h-44 bg-white/5 border border-white/10 rounded-3xl" />
      <div className="h-80 bg-white/5 border border-white/10 rounded-3xl" />
    </div>
  );

  return (
    <div 
      className="min-h-screen font-sans transition-all duration-700 ease-in-out relative overflow-hidden flex flex-col justify-between text-slate-50"
      style={{
        backgroundColor: '#020617',
        backgroundImage: 'linear-gradient(to bottom right, #0f172a, #070a13, #0f172a)'
      }}
    >
      {/* Decorative ambient blurred spots for that premium visual look */}
      <div className="absolute top-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-15%] w-[45vw] h-[45vw] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Primary Dashboard Container */}
      <div className="w-full max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8 relative z-10 flex-1">
        
        {/* APP HEADER */}
        <header className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center space-x-3 text-center sm:text-left">
            <div className="bg-blue-500 text-white p-2.5 rounded-2xl shadow-lg shadow-blue-500/20">
              <CloudSun className="h-6 w-6 animate-bounce text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center justify-center sm:justify-start">
                Aether<span className="text-blue-400">Weather</span>
                <span className="ml-2 px-1.5 py-0.5 bg-white/5 text-blue-400 text-[10px] uppercase font-mono font-bold rounded border border-white/10 leading-none">
                  INTELLIGENCE V1.2
                </span>
              </h1>
              <p className="text-xs text-slate-400 font-mono tracking-wide mt-0.5">
                Meteorological forecasting, dynamic WMO grids & decision rules
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs font-mono text-slate-300 bg-white/5 px-3.5 py-2 rounded-xl border border-white/10 shadow-xs">
            <Database className="h-3.5 w-3.5 text-blue-400 shrink-0" />
            <span>Open-Meteo Engine</span>
            <span className="text-white/20">•</span>
            <RefreshCw 
              className={`h-3 w-3 cursor-pointer hover:text-blue-400 transition ${isLoading ? 'animate-spin' : ''}`}
              onClick={() => fetchWeather(selectedCity)}
              title="Refresh meteorological feed"
            />
          </div>
        </header>

        {/* SEARCH BAR (INTEGRATED DROP-DOWN) */}
        <SearchBar 
          onSelectCity={(city) => fetchWeather(city)}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          currentCity={selectedCity}
          isLoadingWeather={isLoading}
        />

        {/* CORE SCREEN ROUTER (Skeleton / Error / Dashboard) */}
        <main className="min-h-[400px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            {error ? (
              <motion.div 
                key="error-panel"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-md bg-white/5 border border-red-500/20 rounded-3xl p-6 shadow-xl text-center space-y-4 text-slate-100"
              >
                <div className="inline-flex p-3.5 bg-red-500/10 text-red-400 rounded-full">
                  <AlertCircle className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">Geographic Query Failure</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {error}
                  </p>
                </div>
                <div className="pt-2 flex flex-col space-y-2">
                  <button
                    onClick={() => fetchWeather(selectedCity)}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-blue-500/10 transition flex items-center justify-center space-x-1.5"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Attempt Connection Reconnect</span>
                  </button>
                  <button
                    onClick={() => {
                      setError(null);
                      setSelectedCity(DEFAULT_CITY);
                    }}
                    className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-slate-200 rounded-xl text-sm font-semibold transition"
                  >
                    Reset to New York Default
                  </button>
                </div>
              </motion.div>
            ) : isLoading ? (
              <motion.div 
                key="skeleton-panel"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full"
              >
                {renderSkeleton()}
              </motion.div>
            ) : weatherData ? (
              <motion.div 
                key="dashboard-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="w-full"
              >
                <WeatherDashboard 
                  weatherData={weatherData} 
                  selectedCity={selectedCity} 
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </main>

      </div>

      {/* PERSISTENT FOOTER */}
      <footer className="w-full bg-white/5 border-t border-white/10 py-6 mt-12 relative z-10 font-mono text-[10px] text-slate-400">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-center">
          <div>
            <p className="font-semibold text-slate-300 text-xs">
              Weather Intelligence Engine
            </p>
            <p className="mt-0.5">
              Leveraging instant-lookup Geocoding & non-truncated forecast arrays.
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <span className="flex items-center text-slate-400">
              <Database className="h-3 w-3 text-slate-500 mr-1" />
              API Feed: Open-Meteo
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center text-slate-400">
              <Sparkles className="h-3 w-3 text-blue-400 mr-1" />
              Intelligence Core v1.2
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
