import { BadRequestException, Body, Controller, Get, Injectable, NotFoundException, Param, Post, Query } from '@nestjs/common';
import { Db } from './db/db';
import { ChartService } from './chart';
import { minCarat } from './gem-rules';
import { ShopService } from './shop';

const AVAIL = `(g.status='available' OR (g.status='reserved' AND g.reserved_until < UTC_TIMESTAMP()))`;
const COLS = `g.id,g.sku,g.slug,g.title,g.carat,g.dim_mm,g.cut,g.color_grade,g.clarity,g.origin,g.treatment,g.lab,g.certificate_no,g.price_usd,
  COALESCE(g.hex_color,t.color_hex) hex, g.status, g.reserved_until, t.slug type_slug, t.name type_name, t.sanskrit_name, t.planet, t.refractive_index ior`;

@Injectable()
export class GemsService {
  constructor(public db: Db) {}
  async list(f: any) {
    const where: string[] = [AVAIL.replace(/g\./g, 'g.')];
    const p: any[] = [];
    if (f.planet) { where.push('t.planet=?'); p.push(f.planet); }
    if (f.type) { where.push('t.slug=?'); p.push(f.type); }
    if (f.min) { where.push('g.price_usd>=?'); p.push(+f.min); }
    if (f.max) { where.push('g.price_usd<=?'); p.push(+f.max); }
    if (f.minCarat) { where.push('g.carat>=?'); p.push(+f.minCarat); }
    if (f.treatment === 'none') where.push(`g.treatment='none'`);
    if (f.q) { where.push('(g.title LIKE ? OR t.name LIKE ?)'); p.push(`%${f.q}%`, `%${f.q}%`); }
    const order = { price_asc: 'g.price_usd ASC', price_desc: 'g.price_usd DESC', carat: 'g.carat DESC', new: 'g.id DESC' }[f.sort as string] || 'g.id DESC';
    return this.db.q(`SELECT ${COLS} FROM gems g JOIN gem_types t ON t.id=g.gem_type_id WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT 120`, p);
  }
}

@Controller()
export class GemsController {
  constructor(private svc: GemsService, private chart: ChartService, private shop: ShopService) {}

  @Get('gems') list(@Query() q: any) { return this.svc.list(q); }

  @Get('gem-types') types() { return this.svc.db.q('SELECT * FROM gem_types ORDER BY FIELD(planet,"Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu")'); }

  @Get('gem-types/:slug')
  async type(@Param('slug') slug: string) {
    const t = await this.svc.db.one('SELECT * FROM gem_types WHERE slug=?', [slug]);
    if (!t) throw new NotFoundException();
    const stock = await this.svc.list({ type: slug });
    return { type: t, stock };
  }

  @Get('gems/:slug')
  async one(@Param('slug') slug: string) {
    const g = await this.svc.db.one<any>(`SELECT g.*, ${COLS.replace('g.id,', '')} FROM gems g JOIN gem_types t ON t.id=g.gem_type_id WHERE g.slug=?`, [slug]);
    if (!g) throw new NotFoundException();
    const t = await this.svc.db.one('SELECT * FROM gem_types WHERE id=?', [g.gem_type_id]);
    const related = await this.svc.db.q(`SELECT ${COLS} FROM gems g JOIN gem_types t ON t.id=g.gem_type_id WHERE t.planet=? AND g.id<>? AND ${AVAIL} LIMIT 4`, [t!['planet'], g.id]);
    return { gem: g, type: t, related, ritual: this.shop.muhurta(t) };
  }

  /** Cosmic Gem Match: rules decide, stock follows. */
  @Post('gems/match')
  async match(@Body() b: any) {
    const place = await this.chart.resolvePlace(b);
    const chart = this.chart.compute({ date: b.date, time: b.time || '12:00', name: b.name, ...place });
    const weight = Math.min(150, Math.max(30, +b.weightKg || 65));
    const types = await this.svc.db.q<any>('SELECT * FROM gem_types');
    const picks: any[] = [];
    for (const p of chart.gemMatch) {
      const t = types.find((x) => x.slug === p.gemSlug);
      if (!t) continue;
      const stock = p.role === 'avoid' ? [] : (await this.svc.list({ type: t.slug, minCarat: minCarat(weight, +t.min_carat_per_10kg) })).slice(0, 4);
      picks.push({ ...p, gemType: t, minCarat: minCarat(weight, +t.min_carat_per_10kg), stock });
    }
    return { chart: { headline: chart.headline, lagna: chart.lagna, lagnaLord: chart.lagnaLord, planets: chart.planets, houses: chart.houses, moon: chart.moon, dasha: chart.dasha, numerology: chart.numerology, place: place.place }, picks };
  }
}
