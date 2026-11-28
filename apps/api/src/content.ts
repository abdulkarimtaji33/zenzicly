import { BadRequestException, Body, Controller, Get, Headers, NotFoundException, Param, Post, Query } from '@nestjs/common';
import { Db } from './db/db';
import { skyAt } from './sky';
import { createHash } from 'crypto';
import { CurrentUser, AuthUser, AuthGuard, Optional } from './auth/auth';
import { UseGuards } from '@nestjs/common';

@Controller()
export class ContentController {
  constructor(private db: Db) {}

  @Get('home')
  async home() {
    const sky = skyAt(new Date());
    const [gems, courses, articles, testimonials, astrologers] = await Promise.all([
      this.db.q(`SELECT g.slug,g.title,g.carat,g.price_usd,COALESCE(g.hex_color,t.color_hex) hex,t.planet,t.name type_name,t.sanskrit_name FROM gems g JOIN gem_types t ON t.id=g.gem_type_id WHERE g.status='available' ORDER BY g.price_usd DESC LIMIT 6`),
      this.db.q(`SELECT slug,title,subtitle,science,constellation,price_usd FROM courses WHERE status='published' ORDER BY id LIMIT 6`),
      this.db.q(`SELECT slug,title,excerpt,tag,planet FROM articles WHERE status='published' ORDER BY published_at DESC LIMIT 3`),
      this.db.q('SELECT who,place,quote FROM testimonials ORDER BY id LIMIT 6'),
      this.db.q('SELECT slug,name,headline,rating FROM astrologers WHERE active=1 LIMIT 3'),
    ]);
    return { sky: { planets: sky.planets, panchang: sky.panchang, ayanamsa: sky.ayanamsa, time: sky.time }, gems, courses, articles, testimonials, astrologers };
  }

  @Get('articles')
  articles(@Query('planet') planet?: string) {
    return this.db.q(`SELECT slug,title,excerpt,tag,planet,published_at FROM articles WHERE status='published' ${planet ? 'AND planet=?' : ''} ORDER BY published_at DESC`, planet ? [planet] : []);
  }

  @Get('articles/:slug')
  async article(@Param('slug') slug: string) {
    const a = await this.db.one<any>(`SELECT * FROM articles WHERE slug=? AND status='published'`, [slug]);
    if (!a) throw new NotFoundException();
    const gems = a.planet ? await this.db.q(`SELECT g.slug,g.title,g.price_usd,COALESCE(g.hex_color,t.color_hex) hex FROM gems g JOIN gem_types t ON t.id=g.gem_type_id WHERE t.planet=? AND g.status='available' LIMIT 3`, [a.planet]) : [];
    return { article: a, gems };
  }

  @Get('products')
  products() { return this.db.q('SELECT id,slug,title,kind,description,price_usd,stock FROM products WHERE active=1'); }

  @Get('tarot/cards') cards() { return this.db.q('SELECT id,name,arcana,suit FROM tarot_cards ORDER BY id'); }

  /** One card per person per day. Guests are identified by a random id the browser keeps. */
  @UseGuards(AuthGuard) @Optional() @Get('tarot/today')
  async tarot(@Headers('x-guest') guest: string, @CurrentUser() u: AuthUser | null) {
    const who = u ? `u${u.id}` : `g${createHash('sha1').update(String(guest || 'anon')).digest('hex').slice(0, 20)}`;
    const today = new Date().toISOString().slice(0, 10);
    let d = await this.db.one<any>('SELECT card_id,is_reversed FROM tarot_draws WHERE who=? AND draw_date=?', [who, today]);
    if (!d) {
      const seed = createHash('sha256').update(who + today + (process.env.JWT_SECRET || '')).digest();
      const card = (seed[0] * 256 + seed[1]) % 78;
      const rev = seed[2] % 4 === 0 ? 1 : 0;
      await this.db.exec('INSERT IGNORE INTO tarot_draws (who,draw_date,card_id,is_reversed) VALUES (?,?,?,?)', [who, today, card, rev]);
      d = { card_id: card, is_reversed: rev };
    }
    const c = await this.db.one<any>('SELECT * FROM tarot_cards WHERE id=?', [d.card_id]);
    return { card: { id: c.id, name: c.name, arcana: c.arcana, suit: c.suit }, reversed: !!d.is_reversed, meaning: d.is_reversed ? c.reversed : c.upright, date: today };
  }

  @Post('newsletter')
  async news(@Body() b: { email: string }) {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b?.email || '')) throw new BadRequestException('Enter a valid email');
    await this.db.exec('INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)', [b.email.toLowerCase()]);
    return { ok: true };
  }

  @Get('health') health() { return { ok: true, time: new Date().toISOString() }; }
}
