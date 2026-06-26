/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  WeatherConditionDetails, 
  WeatherResponse, 
  IntelligenceRecommendation 
} from '../types';

/**
 * Maps WMO (World Meteorological Organization) weather codes to user-friendly labels,
 * specific Lucide icons, and aesthetic color palettes.
 */
export function getWeatherCondition(code: number, isDay: boolean = true): WeatherConditionDetails {
  // WMO Code references: https://open-meteo.com/en/docs
  switch (code) {
    case 0: // Clear sky
      return {
        label: isDay ? 'Clear Sky' : 'Clear Night',
        iconName: isDay ? 'Sun' : 'Moon',
        bgGradientClass: isDay 
          ? 'from-amber-400 via-orange-400 to-amber-500 text-white' 
          : 'from-slate-900 via-indigo-950 to-slate-950 text-white',
        textClass: isDay ? 'text-amber-600' : 'text-indigo-400',
        cardBgClass: isDay ? 'bg-amber-50/50 border-amber-100' : 'bg-slate-950/40 border-indigo-950/50',
        badgeClass: isDay ? 'bg-amber-100 text-amber-800' : 'bg-indigo-950 text-indigo-200'
      };
    
    case 1: // Mainly clear
    case 2: // Partly cloudy
      return {
        label: code === 1 ? 'Mainly Clear' : 'Partly Cloudy',
        iconName: isDay ? 'CloudSun' : 'CloudMoon',
        bgGradientClass: isDay 
          ? 'from-sky-400 via-blue-400 to-sky-500 text-white' 
          : 'from-slate-800 via-indigo-900 to-slate-900 text-white',
        textClass: isDay ? 'text-sky-600' : 'text-indigo-300',
        cardBgClass: isDay ? 'bg-sky-50/50 border-sky-100' : 'bg-slate-900/40 border-indigo-950/40',
        badgeClass: isDay ? 'bg-sky-100 text-sky-800' : 'bg-indigo-900/50 text-indigo-200'
      };

    case 3: // Overcast
      return {
        label: 'Overcast',
        iconName: 'Cloud',
        bgGradientClass: 'from-slate-400 via-slate-500 to-slate-600 text-white',
        textClass: 'text-slate-600',
        cardBgClass: 'bg-slate-50 border-slate-200',
        badgeClass: 'bg-slate-100 text-slate-800'
      };

    case 45: // Fog
    case 48: // Depositing rime fog
      return {
        label: code === 45 ? 'Fog' : 'Rime Fog',
        iconName: 'CloudFog',
        bgGradientClass: 'from-zinc-400 via-slate-400 to-zinc-500 text-white',
        textClass: 'text-zinc-600',
        cardBgClass: 'bg-zinc-50 border-zinc-200',
        badgeClass: 'bg-zinc-100 text-zinc-800'
      };

    case 51: // Light drizzle
    case 53: // Moderate drizzle
    case 55: // Dense drizzle
      return {
        label: code === 51 ? 'Light Drizzle' : code === 53 ? 'Moderate Drizzle' : 'Dense Drizzle',
        iconName: 'CloudDrizzle',
        bgGradientClass: 'from-blue-300 via-sky-400 to-slate-400 text-white',
        textClass: 'text-blue-500',
        cardBgClass: 'bg-blue-50/50 border-blue-100',
        badgeClass: 'bg-blue-100 text-blue-800'
      };

    case 56: // Freezing Drizzle: Light
    case 57: // Freezing Drizzle: Dense
      return {
        label: 'Freezing Drizzle',
        iconName: 'CloudSnow',
        bgGradientClass: 'from-cyan-300 via-blue-400 to-slate-300 text-white',
        textClass: 'text-cyan-600',
        cardBgClass: 'bg-cyan-50 border-cyan-100',
        badgeClass: 'bg-cyan-100 text-cyan-800'
      };

    case 61: // Slight rain
    case 63: // Moderate rain
    case 65: // Heavy rain
      return {
        label: code === 61 ? 'Slight Rain' : code === 63 ? 'Moderate Rain' : 'Heavy Rain',
        iconName: 'CloudRain',
        bgGradientClass: 'from-blue-500 via-indigo-500 to-slate-600 text-white',
        textClass: 'text-blue-600',
        cardBgClass: 'bg-blue-50 border-blue-200',
        badgeClass: 'bg-blue-100 text-blue-800'
      };

    case 66: // Freezing Rain: Light
    case 67: // Freezing Rain: Heavy
      return {
        label: 'Freezing Rain',
        iconName: 'CloudSnow',
        bgGradientClass: 'from-teal-400 via-blue-500 to-slate-400 text-white',
        textClass: 'text-teal-600',
        cardBgClass: 'bg-teal-50 border-teal-100',
        badgeClass: 'bg-teal-100 text-teal-800'
      };

    case 71: // Slight snow
    case 73: // Moderate snow
    case 75: // Heavy snow
    case 77: // Snow grains
      return {
        label: code === 75 ? 'Heavy Snow' : 'Snowfall',
        iconName: 'Snowflake',
        bgGradientClass: 'from-sky-300 via-indigo-400 to-zinc-200 text-slate-800',
        textClass: 'text-sky-500',
        cardBgClass: 'bg-sky-50 border-sky-100',
        badgeClass: 'bg-sky-100 text-sky-800'
      };

    case 80: // Slight rain showers
    case 81: // Moderate rain showers
    case 82: // Violent rain showers
      return {
        label: 'Rain Showers',
        iconName: 'CloudRainWind',
        bgGradientClass: 'from-indigo-500 via-blue-600 to-slate-700 text-white',
        textClass: 'text-indigo-600',
        cardBgClass: 'bg-indigo-50 border-indigo-100',
        badgeClass: 'bg-indigo-100 text-indigo-800'
      };

    case 85: // Slight snow showers
    case 86: // Heavy snow showers
      return {
        label: 'Snow Showers',
        iconName: 'Snowflake',
        bgGradientClass: 'from-blue-200 via-sky-300 to-slate-300 text-slate-800',
        textClass: 'text-sky-500',
        cardBgClass: 'bg-sky-50/50 border-sky-100',
        badgeClass: 'bg-sky-100 text-sky-800'
      };

    case 95: // Thunderstorm
    case 96: // Thunderstorm with hail
    case 99: // Thunderstorm with heavy hail
      return {
        label: 'Thunderstorm',
        iconName: 'CloudLightning',
        bgGradientClass: 'from-purple-800 via-violet-900 to-indigo-950 text-white',
        textClass: 'text-purple-600',
        cardBgClass: 'bg-purple-50 border-purple-200',
        badgeClass: 'bg-purple-100 text-purple-800'
      };

    default:
      return {
        label: 'Unknown',
        iconName: 'Cloud',
        bgGradientClass: 'from-slate-400 via-slate-500 to-slate-600 text-white',
        textClass: 'text-slate-600',
        cardBgClass: 'bg-slate-50 border-slate-200',
        badgeClass: 'bg-slate-100 text-slate-800'
      };
  }
}

/**
 * Formats ISO date string to user-friendly text
 */
export function formatDate(dateStr: string, format: 'short' | 'full' | 'day' = 'full'): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  if (format === 'day') {
    return date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  }
  
  if (format === 'short') {
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  }
  
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

/**
 * Format hourly time string, e.g. "2026-06-26T08:00" to "8 AM"
 */
export function formatHour(timeStr: string): string {
  const date = new Date(timeStr);
  if (isNaN(date.getTime())) return timeStr;
  
  let hours = date.getHours();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  return `${hours} ${ampm}`;
}

/**
 * Weather Intelligence Engine
 * Generates context-aware, actionable planning recommendations and scores.
 */
export function generateIntelligence(weatherData: WeatherResponse): {
  recommendations: IntelligenceRecommendation[];
  outdoorActivityScore: number;
  activityReason: string;
} {
  const recommendations: IntelligenceRecommendation[] = [];
  const current = weatherData.current;
  const daily = weatherData.daily;
  
  // Current values
  const temp = current.temperature_2m;
  const humidity = current.relative_humidity_2m;
  const wind = current.wind_speed_10m;
  const prec = current.precipitation;
  const code = current.weather_code;
  
  // Forecast values (today / index 0)
  const maxTemp = daily.temperature_2m_max[0] ?? temp;
  const uvMax = daily.uv_index_max[0] ?? 0;
  const probMax = daily.precipitation_probability_max[0] ?? 0;

  // 1. Umbrella / Rain Alerts (Requested specifically)
  const isRainingOrSnowing = code >= 51 && code <= 99;
  if (isRainingOrSnowing || prec > 0 || probMax > 40) {
    recommendations.push({
      id: 'umbrella',
      type: 'alert',
      title: 'Umbrella Highly Recommended',
      description: isRainingOrSnowing 
        ? `Precipitation is actively occurring or imminent. Don't get caught in the wet weather!`
        : `High probability of precipitation today (${probMax}%). Keep an umbrella or rain jacket handy.`,
      metric: `${probMax}% Probability`
    });
  } else if (probMax > 15 && probMax <= 40) {
    recommendations.push({
      id: 'umbrella_caution',
      type: 'warning',
      title: 'Slight Chance of Showers',
      description: 'A minor shower is possible. You might want to carry a compact umbrella just in case.',
      metric: `${probMax}% Probability`
    });
  }

  // 2. UV Index Guidance
  if (uvMax >= 8) {
    recommendations.push({
      id: 'sunscreen',
      type: 'alert',
      title: 'Very High UV Radiation',
      description: 'Extreme risk of harm from unprotected sun exposure. Apply SPF 30+ sunscreen, wear a wide-brimmed hat, and seek shade during midday hours.',
      metric: `UV Index: ${uvMax.toFixed(1)} (Very High)`
    });
  } else if (uvMax >= 5) {
    recommendations.push({
      id: 'sunscreen',
      type: 'warning',
      title: 'Moderate to High UV Index',
      description: 'Sun protection is needed. Remember sunglasses and sunscreen if spending more than 20 minutes outdoors.',
      metric: `UV Index: ${uvMax.toFixed(1)}`
    });
  } else if (uvMax > 0 && uvMax < 3 && temp > 22) {
    recommendations.push({
      id: 'sun_enjoy',
      type: 'success',
      title: 'Safe Sun Exposure',
      description: 'Minimal UV hazards. Perfect time for outdoor walks without heavy sun shields.',
      metric: `UV Index: ${uvMax.toFixed(1)}`
    });
  }

  // 3. Clothing Recommendations
  if (temp < 10) {
    recommendations.push({
      id: 'clothing',
      type: 'info',
      title: 'Heavy Cold Protection',
      description: 'Bracing weather. Bundle up with layers, a thick winter coat, scarf, and gloves to stay insulated.',
      metric: `${temp.toFixed(1)}°C Apparent`
    });
  } else if (temp >= 10 && temp < 18) {
    recommendations.push({
      id: 'clothing',
      type: 'info',
      title: 'Mild Layering Needed',
      description: 'Crisp conditions. A light jacket, fleece, or stylish sweater will keep you perfectly comfortable.',
      metric: `${temp.toFixed(1)}°C Ambient`
    });
  } else if (temp >= 28) {
    recommendations.push({
      id: 'clothing_heat',
      type: 'alert',
      title: 'Heat Safety Advisement',
      description: 'Hot weather conditions. Wear lightweight, breathable light-colored clothing and drink water regularly to avoid heat exhaustion.',
      metric: `${temp.toFixed(1)}°C`
    });
  } else {
    recommendations.push({
      id: 'clothing_perfect',
      type: 'success',
      title: 'Comfortable Attire Weather',
      description: 'Outstanding temperatures. Enjoy shorts, t-shirts, or normal casual light clothing comfortably.',
      metric: `${temp.toFixed(1)}°C`
    });
  }

  // 4. Wind alerts
  if (wind >= 25) {
    recommendations.push({
      id: 'wind_alert',
      type: 'warning',
      title: 'Blustery Winds',
      description: 'Strong gusts are blowing. Secure lightweight outdoor furniture and expect wind resistance while cycling or running.',
      metric: `${wind.toFixed(1)} km/h`
    });
  }

  // 5. Humidity & Comfort index
  if (humidity > 80 && temp >= 26) {
    recommendations.push({
      id: 'humidity_heavy',
      type: 'warning',
      title: 'Muggy & Humid Index',
      description: 'The high humidity increases apparent warmth, making it feel stuffy. Stay hydrated and stick to air-conditioned spaces if sensitive.',
      metric: `${humidity}% Humidity`
    });
  } else if (humidity < 30) {
    recommendations.push({
      id: 'humidity_dry',
      type: 'info',
      title: 'Very Dry Air Atmosphere',
      description: 'Low air moisture. Keep lip balm and skin moisturizer handy, and stay hydrated throughout the day.',
      metric: `${humidity}% Humidity`
    });
  }

  // Activity Score Calculations
  let score = 100;
  let deductions: string[] = [];
  
  // Temperature penalties
  if (temp < 5) {
    score -= 35;
    deductions.push('very cold temperatures');
  } else if (temp < 12) {
    score -= 15;
    deductions.push('chilly weather');
  } else if (temp > 35) {
    score -= 40;
    deductions.push('extreme heat');
  } else if (temp > 30) {
    score -= 20;
    deductions.push('high heat');
  }
  
  // Rain/Precipitation penalties (Heaviest penalty)
  if (prec > 5 || code >= 63) {
    score -= 50;
    deductions.push('heavy rain');
  } else if (prec > 0 || isRainingOrSnowing) {
    score -= 30;
    deductions.push('ongoing precipitation');
  } else if (probMax > 40) {
    score -= 15;
    deductions.push('high rain probability');
  }
  
  // Wind penalties
  if (wind >= 30) {
    score -= 25;
    deductions.push('gale-force winds');
  } else if (wind >= 18) {
    score -= 10;
    deductions.push('breezy winds');
  }
  
  // Humidity penalties
  if (humidity > 85 && temp > 25) {
    score -= 15;
    deductions.push('oppressive humidity');
  }
  
  score = Math.max(0, Math.min(100, score));
  
  let reason = '';
  if (score >= 85) {
    reason = 'Exceptional weather! Ideal conditions for any outdoor pursuits, runs, patio dining, or parks.';
  } else if (score >= 65) {
    reason = 'Favorable weather. Very nice for being outside, though you may face ' + deductions.join(' and ') + '.';
  } else if (score >= 40) {
    reason = 'Mediocre outdoor suitability. Plan cautiously due to ' + deductions.join(', ') + '.';
  } else {
    reason = 'Indoor plans highly suggested today. Poor conditions driven by ' + deductions.join(', ') + '.';
  }

  return {
    recommendations,
    outdoorActivityScore: Math.round(score),
    activityReason: reason
  };
}
