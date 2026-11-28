import { BadRequestException, Body, ConflictException, Controller, Get, NotFoundException, Param, Post, Query, UseGuards } from '@nestjs/common';
import { DateTime } from 'luxon';
import { Db } from './db/db';
import { AuthGuard, AuthUser, CurrentUser } from './auth/auth';

const sqlDt = (d: Date) => d.toISOString().slice(0, 19).replace('T', ' ');

@Controller()
export class ConsultController {
  constructor(private db: Db) {}

  @Get('astrologers')
  list() {
    return this.db.q('SELECT id,slug,name,headline,specialties,languages,rating,price_usd,minutes,timezone FROM astrologers WHERE active=1 ORDER BY id');
  }

  @Get('astrologers/:slug')
  async one(@Param('slug') slug: string) {
    const a = await this.db.one('SELECT * FROM astrologers WHERE slug=? AND active=1', [slug]);
    if (!a) throw new NotFoundException();
    return a;
  }

  /** Slots are generated in the astrologer's timezone and returned as UTC, so any customer timezone is correct. */
  @Get('astrologers/:slug/availability')
  async availability(@Param('slug') slug: string, @Query('days') daysQ = '14') {
    const a = await this.db.one<any>('SELECT * FROM astrologers WHERE slug=? AND active=1', [slug]);
    if (!a) throw new NotFoundException();
    const days = Math.min(30, Math.max(1, +daysQ || 14));
    const taken = await this.db.q<any>(
      `SELECT starts_at FROM bookings WHERE astrologer_id=? AND starts_at > UTC_TIMESTAMP() AND (status IN ('confirmed','completed') OR (status='held' AND hold_until > UTC_TIMESTAMP()))`, [a.id]);
    const busy = new Set(taken.map((t) => new Date(t.starts_at + 'Z').toISOString()));
    const earliest = DateTime.utc().plus({ hours: 3 });
    const out: { date: string; slots: string[] }[] = [];
    const startDay = DateTime.now().setZone(a.timezone).startOf('day');
    for (let i = 0; i < days; i++) {
      const day = startDay.plus({ days: i });
      if (day.weekday === 7) continue; // astrologers rest on Sundays
      const slots: string[] = [];
      for (let h = a.start_hour; h + a.minutes / 60 <= a.end_hour; h += Math.max(1, Math.round(a.minutes / 60))) {
        const s = day.set({ hour: h, minute: 0 }).toUTC();
        if (s < earliest) continue;
        const iso = s.toJSDate().toISOString();
        if (!busy.has(iso)) slots.push(iso);
      }
      if (slots.length) out.push({ date: day.toISODate()!, slots });
    }
    return { astrologer: { slug: a.slug, name: a.name, timezone: a.timezone, minutes: a.minutes, price_usd: a.price_usd }, days: out };
  }

  /** A 10-minute hold. The unique (astrologer, start) key makes double-booking impossible. */
  @UseGuards(AuthGuard) @Post('bookings/hold')
  async hold(@CurrentUser() u: AuthUser, @Body() b: { astrologerId: number; startsAt: string; birthRecordId?: number; notes?: string }) {
    const a = await this.db.one<any>('SELECT * FROM astrologers WHERE id=? AND active=1', [b.astrologerId]);
    const start = new Date(b.startsAt);
    if (!a || Number.isNaN(start.getTime()) || start.getTime() < Date.now() + 2 * 3600_000) throw new BadRequestException('That time is not available');
    const local = DateTime.fromJSDate(start).setZone(a.timezone);
    if (local.minute !== 0 || local.hour < a.start_hour || local.hour >= a.end_hour || local.weekday === 7) throw new BadRequestException('That time is outside working hours');
    const end = new Date(start.getTime() + a.minutes * 60_000);
    await this.db.exec(`DELETE FROM bookings WHERE astrologer_id=? AND starts_at=? AND status IN ('held','cancelled') AND (hold_until < UTC_TIMESTAMP() OR status='cancelled')`, [a.id, sqlDt(start)]);
    await this.db.exec(`DELETE FROM bookings WHERE user_id=? AND status='held'`, [u.id]);
    try {
      const r = await this.db.exec(
        'INSERT INTO bookings (astrologer_id,user_id,birth_record_id,starts_at,ends_at,status,hold_until,notes) VALUES (?,?,?,?,?,?,?,?)',
        [a.id, u.id, b.birthRecordId || null, sqlDt(start), sqlDt(end), 'held', sqlDt(new Date(Date.now() + 10 * 60_000)), (b.notes || '').slice(0, 1000)]);
      return { bookingId: r.insertId, holdUntil: new Date(Date.now() + 10 * 60_000).toISOString() };
    } catch (e: any) {
      if (e.code === 'ER_DUP_ENTRY') throw new ConflictException('Someone just took that slot');
      throw e;
    }
  }

  @UseGuards(AuthGuard) @Get('me/bookings')
  mine(@CurrentUser() u: AuthUser) {
    return this.db.q(`SELECT b.id,b.starts_at,b.ends_at,b.status,b.video_link,a.name astrologer,a.slug FROM bookings b JOIN astrologers a ON a.id=b.astrologer_id
      WHERE b.user_id=? AND b.status IN ('confirmed','completed') ORDER BY b.starts_at DESC`, [u.id]);
  }
}
