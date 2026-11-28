// Live sky + panchang, built on Swiss Ephemeris (same engine as vedic-calc).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const swe = require('swisseph-v2');
import { NAKSHATRA_NAMES, SIGNS, PLANETS, nakshatraOf } from './vedic-calc';

const norm = (x: number) => ((x % 360) + 360) % 360;
const IDS: Record<string, number> = {
  Sun: swe.SE_SUN, Moon: swe.SE_MOON, Mercury: swe.SE_MERCURY, Venus: swe.SE_VENUS,
  Mars: swe.SE_MARS, Jupiter: swe.SE_JUPITER, Saturn: swe.SE_SATURN, Rahu: swe.SE_MEAN_NODE,
};
const TITHIS = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'];
const YOGAS = ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'];
const KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga', 'Kimstughna'];

export function julianDay(d: Date) {
  return swe.swe_julday(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600, 1);
}

export function skyAt(d: Date) {
  const jd = julianDay(d);
  swe.swe_set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const sidFlags = swe.SEFLG_SIDEREAL | swe.SEFLG_SPEED;
  const sunTrop = swe.swe_calc_ut(jd, swe.SE_SUN, swe.SEFLG_SPEED).longitude;
  const sunSid = swe.swe_calc_ut(jd, swe.SE_SUN, sidFlags).longitude;
  const ayanamsa = norm(sunTrop - sunSid);
  const planets: any[] = [];
  for (const name of PLANETS) {
    let lon: number, speed: number;
    if (name === 'Ketu') {
      const r = planets.find((p) => p.planet === 'Rahu');
      lon = norm(r.longitude + 180);
      speed = r.speed;
    } else {
      const r = swe.swe_calc_ut(jd, IDS[name], sidFlags);
      lon = r.longitude;
      speed = r.longitudeSpeed;
    }
    const si = Math.floor(lon / 30);
    const nk = nakshatraOf(lon);
    planets.push({
      planet: name, longitude: lon, tropical: norm(lon + ayanamsa), speed,
      sign: SIGNS[si], signIndex: si, degreeInSign: lon % 30,
      retrograde: name === 'Rahu' || name === 'Ketu' ? true : speed < 0,
      nakshatra: nk.name, pada: nk.pada,
    });
  }
  const sun = planets[0].longitude, moon = planets[1].longitude;
  const elong = norm(moon - sun);
  const tithiNum = Math.floor(elong / 12) + 1; // 1..30
  const paksha = tithiNum <= 15 ? 'Shukla' : 'Krishna';
  const tithiIdx = (tithiNum - 1) % 15;
  const tithiName = tithiNum === 15 ? 'Purnima' : tithiNum === 30 ? 'Amavasya' : TITHIS[tithiIdx];
  const yoga = YOGAS[Math.floor(norm(sun + moon) / (360 / 27)) % 27];
  const karanaIdx = Math.floor(elong / 6); // 0..59
  const karana = karanaIdx === 0 ? 'Kimstughna' : karanaIdx >= 57 ? ['Shakuni', 'Chatushpada', 'Naga'][karanaIdx - 57] : KARANAS[(karanaIdx - 1) % 7];
  const illumination = (1 - Math.cos((elong * Math.PI) / 180)) / 2;
  return {
    time: d.toISOString(), jd, ayanamsa, planets,
    panchang: {
      tithi: tithiName, tithiNumber: tithiNum, paksha, nakshatra: nakshatraOf(moon).name, pada: nakshatraOf(moon).pada,
      yoga, karana, moonElongation: elong, moonIllumination: illumination, waxing: elong < 180,
    },
  };
}

export const WEEKDAY_PLANET = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
export { NAKSHATRA_NAMES };
