/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import * as Icons from 'lucide-react';
import { 
  WeatherResponse, 
  GeocodingResult, 
  IntelligenceRecommendation 
} from '../types';
import { 
  getWeatherCondition, 
  formatDate, 
  formatHour, 
  generateIntelligence 
} from '../utils/weatherUtils';

interface WeatherDashboardProps {
  weatherData: WeatherResponse;
  selectedCity: GeocodingResult;
}

// Helper component to render icons dynamically and safely
export function WeatherIcon({ name, className = 'h-6 w-6' }: { name: string; className?: string }) {
  const IconComponent = (Icons as any)[name] || Icons.Cloud;
  return <IconComponent className={className} />;
}

export function WeatherDashboard({ weatherData, selectedCity }: WeatherDashboardProps) {
  const current = weatherData.current;
  const daily = weatherData.daily;
  const hourly = weatherData.hourly;
  
  // Extract state elements
  const condition = getWeatherCondition(current.weather_code, current.is_day === 1);
  const { recommendations, outdoorActivityScore, activityReason } = generateIntelligence(weatherData);

  // Focus hour for interactive 24h cards
  const [selectedHourIndex, setSelectedHourIndex] = useState<number>(0);

  // Find current hour index in forecast (or default to 0)
  const currentHourStr = new Date().toISOString().substring(0, 13) + ':00';
  const getInitialHourIndex = () => {
    const idx = hourly.time.findIndex(t => t.startsWith(currentHourStr));
    return idx !== -1 ? idx : 0;
  };

  const getWindDirectionName = (deg: number) => {
    const sectors = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return sectors[Math.round(deg / 45) % 8];
  };

  // Find weekly absolute min and max for temperature bar scaling
  const weeklyMax = Math.max(...daily.temperature_2m_max);
  const weeklyMin = Math.min(...daily.temperature_2m_min);
  const tempRange = weeklyMax - weeklyMin;

  return (
    <div className="space-y-6 w-full animate-in fade-in duration-500" id="weather-dashboard-bento">
      
      {/* 1. HERO CARD & PRIMARY METRICS (GRID) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* HERO CARD - Current Temp & Status */}
        <div 
          className={`lg:col-span-1 rounded-3xl p-6 shadow-xl relative overflow-hidden bg-gradient-to-br ${condition.bgGradientClass} flex flex-col justify-between min-h-[320px] transition-all duration-500 border border-white/10`}
          id="current-weather-hero-card"
        >
          {/* Subtle meteorological coordinate print (Architectural Honesty) */}
          <div className="absolute top-4 right-4 text-[10px] font-mono opacity-40 leading-none text-right">
            <span>LAT: {selectedCity.latitude.toFixed(3)}</span><br />
            <span>LON: {selectedCity.longitude.toFixed(3)}</span>
          </div>

          <div>
            <div className="flex items-center space-x-1.5 opacity-90 mb-1">
              <Icons.Navigation className="h-3 w-3 fill-current rotate-45 shrink-0" />
              <span className="text-xs uppercase tracking-wider font-mono font-bold">
                {selectedCity.admin1 || selectedCity.country || 'Territory'}
              </span>
            </div>
            
            <h2 className="text-3xl font-black tracking-tight leading-tight mb-1 truncate">
              {selectedCity.name}
            </h2>
            
            <p className="text-xs opacity-80 font-mono">
              {formatDate(current.time)}
            </p>
          </div>

          <div className="my-auto py-4 flex items-center justify-between">
            <div>
              <div className="flex items-baseline">
                <span className="text-6xl sm:text-7xl font-extrabold tracking-tighter">
                  {Math.round(current.temperature_2m)}
                </span>
                <span className="text-3xl font-medium ml-1">°C</span>
              </div>
              <p className="text-sm font-semibold opacity-95 tracking-wide mt-1.5 flex items-center space-x-1">
                <span>{condition.label}</span>
                <span className="opacity-70">•</span>
                <span className="text-xs font-normal opacity-90">Feels like {Math.round(current.apparent_temperature)}°C</span>
              </p>
            </div>
            
            {/* Massive Weather Icon */}
            <div className="bg-white/15 p-4 rounded-3xl backdrop-blur-md shadow-inner">
              <WeatherIcon name={condition.iconName} className="h-16 w-16 text-white drop-shadow-md animate-pulse" />
            </div>
          </div>

          {/* Quick Sunrise / Sunset Details */}
          <div className="border-t border-white/15 pt-3 flex items-center justify-between text-xs opacity-90 font-mono">
            <div className="flex items-center space-x-2">
              <Icons.Sunrise className="h-4 w-4 text-amber-200" />
              <div>
                <span className="block text-[10px] opacity-70">SUNRISE</span>
                <span className="font-bold">{daily.sunrise[0]?.substring(11, 16) || '06:00'}</span>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-right">
              <div>
                <span className="block text-[10px] opacity-70">SUNSET</span>
                <span className="font-bold">{daily.sunset[0]?.substring(11, 16) || '18:00'}</span>
              </div>
              <Icons.Sunset className="h-4 w-4 text-orange-200" />
            </div>
          </div>
        </div>

        {/* CURRENT CONDITIONS METRICS GRID (BENTO BOX) */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4" id="meteorology-metrics-bento">
          
          {/* Card 1: Wind */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between shadow-lg hover:border-blue-500/30 transition duration-300 text-slate-100">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold tracking-wider uppercase font-mono">Wind Speed</span>
              <Icons.Wind className="h-4 w-4 text-blue-400" />
            </div>
            <div className="my-2">
              <div className="text-2xl font-black text-white tracking-tight">
                {current.wind_speed_10m} <span className="text-xs font-medium text-slate-400">km/h</span>
              </div>
              <div className="text-xs text-slate-300 flex items-center mt-1 space-x-1 font-mono">
                <Icons.Compass className="h-3 w-3 shrink-0 text-slate-400" style={{ transform: `rotate(${current.wind_direction_10m}deg)` }} />
                <span>Direction: {getWindDirectionName(current.wind_direction_10m)} ({current.wind_direction_10m}°)</span>
              </div>
            </div>
            <div className="text-[10px] text-slate-300 bg-white/5 py-1 px-2 rounded-lg font-mono border border-white/5">
              Max forecast: {daily.wind_speed_10m_max[0]} km/h
            </div>
          </div>

          {/* Card 2: Humidity */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between shadow-lg hover:border-blue-500/30 transition duration-300 text-slate-100">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold tracking-wider uppercase font-mono">Humidity</span>
              <Icons.Droplets className="h-4 w-4 text-sky-400" />
            </div>
            <div className="my-2">
              <div className="text-2xl font-black text-white tracking-tight">
                {current.relative_humidity_2m}%
              </div>
              <div className="text-xs text-slate-300 mt-1 font-mono">
                Dew point: {Math.round(current.temperature_2m - ((100 - current.relative_humidity_2m) / 5))}°C (approx)
              </div>
            </div>
            <div className="text-[10px] text-slate-300 bg-white/5 py-1 px-2 rounded-lg font-mono border border-white/5">
              Atmospheric water vapor index
            </div>
          </div>

          {/* Card 3: UV Index */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between shadow-lg hover:border-blue-500/30 transition duration-300 text-slate-100">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold tracking-wider uppercase font-mono">UV Index</span>
              <Icons.SunDim className="h-4 w-4 text-amber-400" />
            </div>
            <div className="my-2">
              <div className="text-2xl font-black text-white tracking-tight">
                {daily.uv_index_max[0]?.toFixed(1) || '0.0'}
              </div>
              <div className="text-xs font-semibold mt-1 font-mono" style={{
                color: (daily.uv_index_max[0] ?? 0) >= 8 ? '#f87171' : (daily.uv_index_max[0] ?? 0) >= 5 ? '#fbbf24' : '#34d399'
              }}>
                {(daily.uv_index_max[0] ?? 0) >= 8 ? 'Very High Alert' : (daily.uv_index_max[0] ?? 0) >= 5 ? 'Moderate to High' : 'Safe/Low'}
              </div>
            </div>
            <div className="text-[10px] text-slate-300 bg-white/5 py-1 px-2 rounded-lg font-mono border border-white/5">
              Max daily sun exposure rating
            </div>
          </div>

          {/* Card 4: Precipitation Status */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between shadow-lg hover:border-blue-500/30 transition duration-300 text-slate-100">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold tracking-wider uppercase font-mono">Precipitation</span>
              <Icons.CloudRain className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="my-2">
              <div className="text-2xl font-black text-white tracking-tight">
                {current.precipitation} <span className="text-xs font-medium text-slate-400">mm</span>
              </div>
              <div className="text-xs text-slate-300 mt-1 font-mono">
                Peak probability: {daily.precipitation_probability_max[0]}%
              </div>
            </div>
            <div className="text-[10px] text-slate-300 bg-white/5 py-1 px-2 rounded-lg font-mono border border-white/5">
              Rain/Showers amount today
            </div>
          </div>

          {/* Card 5: Cloud Cover */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between shadow-lg hover:border-blue-500/30 transition duration-300 text-slate-100">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold tracking-wider uppercase font-mono">Cloud Cover</span>
              <Icons.Cloudy className="h-4 w-4 text-teal-400" />
            </div>
            <div className="my-2">
              <div className="text-2xl font-black text-white tracking-tight">
                {current.cloud_cover}%
              </div>
              <div className="text-xs text-slate-300 mt-1 font-mono">
                Sky blockage fraction
              </div>
            </div>
            <div className="text-[10px] text-slate-300 bg-white/5 py-1 px-2 rounded-lg font-mono border border-white/5">
              Overcast visual indicator
            </div>
          </div>

          {/* Card 6: Daily Range */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between shadow-lg hover:border-blue-500/30 transition duration-300 col-span-2 sm:col-span-1 text-slate-100">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold tracking-wider uppercase font-mono">Daily Bound</span>
              <Icons.Thermometer className="h-4 w-4 text-rose-400" />
            </div>
            <div className="my-2">
              <div className="text-lg font-black text-white tracking-tight">
                {Math.round(daily.temperature_2m_max[0] ?? 0)}°C <span className="text-slate-500 font-normal">/</span> {Math.round(daily.temperature_2m_min[0] ?? 0)}°C
              </div>
              <div className="text-xs text-slate-300 mt-1 font-mono">
                Span: {( (daily.temperature_2m_max[0] ?? 0) - (daily.temperature_2m_min[0] ?? 0) ).toFixed(1)}°C difference
              </div>
            </div>
            <div className="text-[10px] text-slate-300 bg-white/5 py-1 px-2 rounded-lg font-mono border border-white/5">
              Atmospheric temperature limits
            </div>
          </div>

        </div>
      </div>

      {/* 2. DYNAMIC WEATHER INTELLIGENCE REPORT BOARD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="weather-intelligence-report-grid">
        
        {/* OUTDOOR ACTIVITY INDEX & ADVISORY */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 shadow-xl md:col-span-1 flex flex-col justify-between text-slate-100">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="font-bold text-white text-sm tracking-wide uppercase font-mono flex items-center">
                <Icons.Activity className="h-4 w-4 text-emerald-400 mr-1.5 animate-pulse" />
                Outdoor Activity Score
              </h3>
              <span className="text-2xl font-black font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-2xl border border-emerald-500/20">
                {outdoorActivityScore}%
              </span>
            </div>

            {/* Visual Gauge Bar */}
            <div className="my-6">
              <div className="w-full bg-white/5 h-3.5 rounded-full overflow-hidden p-[2px] border border-white/10">
                <div 
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{ 
                    width: `${outdoorActivityScore}%`,
                    backgroundImage: 'linear-gradient(to right, #f87171, #fbbf24, #34d399)'
                  }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-2">
                <span>0% POOR</span>
                <span>50% MED</span>
                <span>100% EXCELLENT</span>
              </div>
            </div>

            <p className="text-sm font-semibold text-slate-200 leading-snug">
              {activityReason}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-400 font-mono">
            Generated using real-time meteorology metrics including UV index, wind speeds, air saturation and thermal bounds.
          </div>
        </div>

        {/* METEOROLOGICAL INTELLIGENCE & RECOMMENDATIONS */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 shadow-xl md:col-span-2 text-slate-100">
          <h3 className="font-bold text-white text-sm tracking-wide uppercase font-mono flex items-center pb-4 border-b border-white/10">
            <Icons.Sparkles className="h-4 w-4 text-amber-400 mr-1.5" />
            Intelligence-Driven Recommendations
          </h3>

          <div className="mt-4 space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
            {recommendations.length > 0 ? (
              recommendations.map((rec) => {
                let cardStyle = 'bg-blue-500/10 border-blue-500/20 text-blue-200';
                let iconStyle = 'bg-blue-500/20 text-blue-400';
                let tagStyle = 'bg-blue-500/30 text-blue-200';
                let Icon = Icons.Info;

                if (rec.type === 'alert') {
                  cardStyle = 'bg-rose-500/10 border-rose-500/20 text-rose-200';
                  iconStyle = 'bg-rose-500/20 text-rose-400';
                  tagStyle = 'bg-rose-500/30 text-rose-200';
                  Icon = Icons.AlertOctagon;
                } else if (rec.type === 'warning') {
                  cardStyle = 'bg-amber-500/10 border-amber-500/20 text-amber-200';
                  iconStyle = 'bg-amber-500/20 text-amber-400';
                  tagStyle = 'bg-amber-500/30 text-amber-200';
                  Icon = Icons.AlertTriangle;
                } else if (rec.type === 'success') {
                  cardStyle = 'bg-emerald-500/10 border-emerald-500/20 text-emerald-200';
                  iconStyle = 'bg-emerald-500/20 text-emerald-400';
                  tagStyle = 'bg-emerald-500/30 text-emerald-200';
                  Icon = Icons.CheckCircle;
                }

                return (
                  <div 
                    key={rec.id} 
                    className={`flex items-start space-x-4 p-4 rounded-2xl border transition duration-150 ${cardStyle}`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${iconStyle}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-1 w-full">
                      <div className="flex items-center justify-between flex-wrap gap-1.5">
                        <h4 className="font-bold text-sm tracking-tight text-white">{rec.title}</h4>
                        {rec.metric && (
                          <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full ${tagStyle}`}>
                            {rec.metric}
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed opacity-90">{rec.description}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-slate-400 flex flex-col items-center justify-center space-y-2">
                <Icons.Smile className="h-10 w-10 text-slate-500" />
                <p className="text-sm font-medium text-slate-300">Clear Skies & Perfect Comfort</p>
                <p className="text-xs opacity-70">No meteorological advisories are currently active for this region.</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* 3. HOURLY TIMELINE FORECAST */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6 shadow-xl text-slate-100" id="hourly-forecast-timeline">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
          <h3 className="font-bold text-white text-sm tracking-wide uppercase font-mono flex items-center">
            <Icons.Clock className="h-4 w-4 text-sky-400 mr-1.5" />
            24-Hour Timeline Forecast
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            Scroll horizontally to explore
          </span>
        </div>

        {/* Scrollable grid strip */}
        <div className="flex space-x-3 overflow-x-auto pb-4 pt-1 px-1 scroll-smooth no-scrollbar">
          {hourly.time.slice(0, 24).map((time, idx) => {
            const hTemp = hourly.temperature_2m[idx];
            const hProb = hourly.precipitation_probability[idx] ?? 0;
            const hCode = hourly.weather_code[idx];
            const hCond = getWeatherCondition(hCode, true); // default day icons for clean timeline
            const isSelected = selectedHourIndex === idx;

            return (
              <button
                key={time}
                onClick={() => setSelectedHourIndex(idx)}
                className={`flex-none w-20 py-4 px-2 rounded-2xl border text-center transition-all duration-300 focus:outline-none focus:ring-1 focus:ring-blue-500/20 ${
                  isSelected 
                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20 scale-102 font-bold'
                    : 'bg-white/5 border-white/10 text-slate-200 hover:border-blue-400 hover:bg-white/10'
                }`}
              >
                <span className={`block text-[11px] uppercase tracking-tighter mb-2 font-mono ${isSelected ? 'text-blue-100 font-semibold' : 'text-slate-400'}`}>
                  {formatHour(time)}
                </span>

                <div className={`p-2 rounded-xl inline-block mb-2 ${isSelected ? 'bg-white/10' : 'bg-white/5'}`}>
                  <WeatherIcon 
                    name={hCond.iconName} 
                    className={`h-6 w-6 ${isSelected ? 'text-white' : hCond.textClass}`} 
                  />
                </div>

                <span className="block text-base font-extrabold tracking-tighter text-white">
                  {Math.round(hTemp)}°
                </span>

                {hProb > 0 ? (
                  <span className={`inline-flex items-center text-[9px] font-mono font-bold mt-1.5 px-1 py-0.5 rounded-sm ${
                    isSelected ? 'bg-blue-700/60 text-white' : 'bg-blue-500/20 text-blue-300'
                  }`}>
                    💧{hProb}%
                  </span>
                ) : (
                  <span className="block text-[9px] text-slate-500 font-mono mt-1.5 opacity-60">Dry</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Dynamic hour interactive expansion box */}
        <div className="mt-4 p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-300 font-mono gap-3">
          <div className="flex items-center space-x-3">
            <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold py-1 px-2.5 rounded-full uppercase">
              Hour Analytics
            </span>
            <span className="font-semibold text-white">
              {formatHour(hourly.time[selectedHourIndex])} ({formatDate(hourly.time[selectedHourIndex], 'short')})
            </span>
          </div>
          
          <div className="flex items-center space-x-5 flex-wrap justify-center">
            <span className="flex items-center text-slate-200">
              <Icons.Thermometer className="h-3.5 w-3.5 text-rose-400 mr-1 shrink-0" />
              Temp: <strong className="ml-1 text-white">{hourly.temperature_2m[selectedHourIndex]}°C</strong>
            </span>
            <span className="flex items-center text-slate-200">
              <Icons.Droplets className="h-3.5 w-3.5 text-sky-400 mr-1 shrink-0" />
              Humidity: <strong className="ml-1 text-white">{hourly.relative_humidity_2m[selectedHourIndex]}%</strong>
            </span>
            <span className="flex items-center text-slate-200">
              <Icons.CloudRain className="h-3.5 w-3.5 text-indigo-400 mr-1 shrink-0" />
              Precip. Prob: <strong className="ml-1 text-white">{hourly.precipitation_probability[selectedHourIndex]}%</strong>
            </span>
          </div>
        </div>

      </div>

      {/* 4. 7-DAY FORECAST TIMELINE */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6 shadow-xl text-slate-100" id="weekly-forecast-container">
        <h3 className="font-bold text-white text-sm tracking-wide uppercase font-mono flex items-center mb-4 pb-3 border-b border-white/10">
          <Icons.CalendarDays className="h-4 w-4 text-indigo-400 mr-1.5" />
          Pro-Forma 7-Day Forecast
        </h3>

        <div className="space-y-1">
          {daily.time.map((dayTime, idx) => {
            const dMax = daily.temperature_2m_max[idx];
            const dMin = daily.temperature_2m_min[idx];
            const dCode = daily.weather_code[idx];
            const dCond = getWeatherCondition(dCode, true);
            const dProb = daily.precipitation_probability_max[idx] ?? 0;
            const dRainSum = daily.precipitation_sum[idx] ?? 0;

            // Calculate percentage bounds of temperatures relative to the whole week
            // to make an Apple-Weather style aligned range bar!
            const minPercent = tempRange > 0 ? ((dMin - weeklyMin) / tempRange) * 100 : 0;
            const maxPercent = tempRange > 0 ? ((dMax - weeklyMin) / tempRange) * 100 : 100;
            const barWidth = Math.max(8, maxPercent - minPercent);

            return (
              <div 
                key={dayTime}
                className="flex items-center justify-between py-3.5 px-2 hover:bg-white/5 rounded-2xl transition group"
              >
                {/* Day of Week */}
                <div className="w-24 font-bold text-white font-sans group-hover:text-blue-400 transition">
                  <span className="text-sm block md:hidden">
                    {formatDate(dayTime, 'day')}
                  </span>
                  <span className="text-sm hidden md:block">
                    {formatDate(dayTime, 'short')}
                  </span>
                  <span className="text-[10px] text-slate-400 block font-mono font-normal">
                    {idx === 0 ? 'Today' : 'Forecast'}
                  </span>
                </div>

                {/* Status Indicator */}
                <div className="flex items-center space-x-3 w-32 md:w-40 shrink-0">
                  <div className={`p-1.5 rounded-lg border border-white/5 bg-white/5`}>
                    <WeatherIcon name={dCond.iconName} className={`h-5 w-5 ${dCond.textClass}`} />
                  </div>
                  <span className="text-xs font-semibold text-slate-300 text-left truncate leading-tight block">
                    {dCond.label}
                  </span>
                </div>

                {/* Rain Meter */}
                <div className="w-16 md:w-20 text-center shrink-0">
                  {dProb > 20 ? (
                    <div className="flex flex-col items-center leading-none">
                      <span className="text-[10px] font-mono text-blue-400 font-bold">💧 {dProb}%</span>
                      {dRainSum > 0 && (
                        <span className="text-[9px] font-mono text-slate-400 mt-0.5">{dRainSum.toFixed(1)}mm</span>
                      )}
                    </div>
                  ) : (
                    <span className="text-[10px] font-mono text-slate-500">Dry</span>
                  )}
                </div>

                {/* Temperature Range Slider / Bar (Premium Apple Weather Style) */}
                <div className="flex items-center space-x-3 flex-1 justify-end max-w-xs pl-4">
                  <span className="text-xs text-slate-400 font-mono w-8 text-right font-medium">
                    {Math.round(dMin)}°
                  </span>
                  
                  {/* The visual temperature span bar */}
                  <div className="hidden sm:block flex-1 h-2 bg-white/10 rounded-full relative overflow-hidden border border-white/5 p-[1px]">
                    <div 
                      className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-400"
                      style={{ 
                        left: `${minPercent}%`, 
                        width: `${barWidth}%` 
                      }}
                    />
                  </div>

                  <span className="text-xs text-slate-200 font-mono w-8 text-left font-bold">
                    {Math.round(dMax)}°
                  </span>
                </div>

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
