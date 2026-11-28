import { BadRequestException, Body, Controller, Delete, Get, Injectable, Param, Post, Query, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Db } from './db/db';
import { AuthGuard, AuthUser, CurrentUser } from './auth/auth';
import { calculateChart, calculateMahadasha, localToUtc, nakshatraOf } from './vedic-calc';
import { reduceToSingle, calculateNameNumber } from './numerology';
import { skyAt } from './sky';
import { matchGems, SIGN_LORD } from './gem-rules';

export interface ChartInput { date: string; time: string; lat: number; lon: number; tz: string; name?: string }

@Injectable()
export class ChartService {
  constructor(private db: Db) {}

  compute(i: ChartInput) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(i.date);
    const t = /^(\d{1,2}):(\d{2})$/.exec(i.time || '12:00');
    if (!m || !t) throw new BadRequestException('Use date YYYY-MM-DD and time HH:MM');
    if (!Number.isFinite(i.lat) || !Number.isFinite(i.lon) || Math.abs(i.lat) > 90 || Math.abs(i.lon) > 180) throw new BadRequestException('Invalid place');
    const [y, mo, d] = [+m[1], +m[2], +m[3]];
    if (y < 1800 || y > 2100) throw new BadRequestException('Year out of range');
    const [h, mi] = [+t[1], +t[2]];
    const chart = calculateChart(y, mo, d, h, mi, 0, i.lat, i.lon, i.tz || 'UTC');
    const moon = chart.planets.find((p) => p.planet === 'Moon')!;
    const utc = localToUtc(y, mo, d, h, mi, 0, i.tz || 'UTC');
    const birthUtc = new Date(Date.UTC(utc.year, utc.month - 1, utc.day, utc.hour, utc.minute, utc.second));
    const dasha = calculateMahadasha(moon.longitude, birthUtc);
    const lagnaLord = SIGN_LORD[chart.lagna.sign];
    const digits = i.date.replace(/-/g, '').split('').map(Number);
    const lifePath = reduceToSingle(digits.reduce((a, b) => a + b, 0));
    const birthNumber = reduceToSingle(d);
    const nameNo = i.name ? calculateNameNumber(i.name) : null;
    const picks = matchGems(chart.lagna.sign, chart.planets);
    return {
      input: i,
      lagna: chart.lagna, lagnaLord,
      planets: chart.planets, houses: chart.houses,
      moon: { sign: moon.sign, nakshatra: nakshatraOf(moon.longitude) },
      dasha: { lordAtBirth: dasha.dashaLordAtBirth, periods: dasha.periods },
      numerology: { birthNumber, lifePath, name: nameNo },
      gemMatch: picks,
      headline: `${chart.lagna.sign} rising, ${lagnaLord}-ruled, ${moon.sign} Moon in ${nakshatraOf(moon.longitude).name}`,
      ayanamsa: chart.ayanamsa,
    };
  }

  async resolvePlace(b: any) {
    if (b.cityId) {
      const c = await this.db.one<any>('SELECT * FROM cities WHERE id=?', [b.cityId]);
      if (!c) throw new BadRequestException('Unknown city');
      return { lat: +c.latitude, lon: +c.longitude, tz: c.timezone || 'UTC', place: `${c.name}, ${c.country_name}` };
    }
    return { lat: +b.lat, lon: +b.lon, tz: b.tz || 'UTC', place: b.place || `${b.lat}, ${b.lon}` };
  }
}

@Controller()
export class ChartController {
  constructor(private svc: ChartService, private db: Db) {}

  @Get('cities')
  async cities(@Query('q') q = '') {
    q = q.trim();
    if (q.length < 2) return [];
    return this.db.q(
      `SELECT id, name, state_name, country_name, country_code, latitude, longitude, timezone FROM cities
       WHERE name LIKE ? ORDER BY (name = ?) DESC, population DESC LIMIT 8`, [q + '%', q]);
  }

  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Post('chart')
  async chart(@Body() b: any) {
    const place = await this.svc.resolvePlace(b);
    const chart = this.svc.compute({ date: b.date, time: b.time || '12:00', name: b.name, ...place });
    return { ...chart, place: place.place };
  }

  @Get('sky/now')
  now(@Query('at') at?: string) {
    const d = at ? new Date(at) : new Date();
    if (Number.isNaN(d.getTime())) throw new BadRequestException('bad time');
    return skyAt(d);
  }

  @UseGuards(AuthGuard) @Get('me/charts')
  async mine(@CurrentUser() u: AuthUser) {
    return this.db.q('SELECT id,name,birth_local,timezone,place_name,latitude,longitude,is_primary,chart_json FROM birth_records WHERE user_id=? AND deleted_at IS NULL ORDER BY is_primary DESC, id DESC', [u.id]);
  }

  @UseGuards(AuthGuard) @Post('me/charts')
  async save(@CurrentUser() u: AuthUser, @Body() b: any) {
    const place = await this.svc.resolvePlace(b);
    const chart = this.svc.compute({ date: b.date, time: b.time || '12:00', name: b.name, ...place });
    const n = await this.db.one<any>('SELECT COUNT(*) c FROM birth_records WHERE user_id=? AND deleted_at IS NULL', [u.id]);
    if (n.c >= 20) throw new BadRequestException('Chart limit reached');
    const r = await this.db.exec(
      'INSERT INTO birth_records (user_id,name,birth_local,timezone,place_name,latitude,longitude,is_primary,chart_json) VALUES (?,?,?,?,?,?,?,?,?)',
      [u.id, String(b.name || 'Me').slice(0, 120), `${b.date} ${b.time || '12:00'}:00`, place.tz, place.place, place.lat, place.lon, n.c === 0 ? 1 : 0, JSON.stringify(chart)]);
    return { id: r.insertId, chart };
  }

  @UseGuards(AuthGuard) @Delete('me/charts/:id')
  async del(@CurrentUser() u: AuthUser, @Param('id') id: number) {
    await this.db.exec('UPDATE birth_records SET deleted_at=NOW() WHERE id=? AND user_id=?', [id, u.id]);
    return { ok: true };
  }
}
