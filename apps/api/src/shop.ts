import { BadRequestException, Body, Controller, Get, Headers, HttpCode, Injectable, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { Db } from './db/db';
import { AuthGuard, AuthUser, CurrentUser, Optional } from './auth/auth';
import { skyAt } from './sky';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const NK_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const HOLD_MIN = 15;
const mysqlDate = (d: Date) => d.toISOString().slice(0, 19).replace('T', ' ');

@Injectable()
export class ShopService {
  constructor(private db: Db) {}

  /** Best wearing days in the next 35 days, from the real sky. */
  muhurta(type: any) {
    const wd = WEEKDAYS.indexOf(type.weekday);
    const out: any[] = [];
    const base = new Date();
    base.setUTCHours(1, 0, 0, 0);
    for (let i = 1; i <= 35; i++) {
      const d = new Date(base.getTime() + i * 86400_000);
      if (d.getUTCDay() !== wd) continue;
      const s = skyAt(d);
      const moon = s.planets[1];
      let score = 0;
      const why: string[] = [];
      if (s.panchang.waxing) { score += 2; why.push('waxing Moon'); }
      if (NK_LORDS[Math.floor(moon.longitude / (360 / 27)) % 9] === type.planet) { score += 3; why.push(`Moon in a ${type.planet}-ruled nakshatra`); }
      if ([4, 9, 14, 19, 24, 29, 30].includes(s.panchang.tithiNumber)) { score -= 2; why.push('inauspicious tithi'); }
      out.push({ date: d.toISOString().slice(0, 10), score, tithi: `${s.panchang.paksha} ${s.panchang.tithi}`, nakshatra: s.panchang.nakshatra, why });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 3);
  }

  async fulfil(orderId: number) {
    const order = await this.db.one<any>('SELECT * FROM orders WHERE id=?', [orderId]);
    if (!order || order.status !== 'pending') return;
    const items = await this.db.q<any>('SELECT * FROM order_items WHERE order_id=?', [orderId]);
    await this.db.tx(async (c) => {
      for (const it of items) {
        if (it.item_type === 'gem') {
          await c.query(`UPDATE gems SET status='sold', reserved_until=NULL, reserved_by=NULL WHERE id=?`, [it.item_id]);
          const [rows]: any = await c.query('SELECT t.* FROM gems g JOIN gem_types t ON t.id=g.gem_type_id WHERE g.id=?', [it.item_id]);
          const t = rows[0];
          const ritual = { finger: t.finger, metal: t.metal, weekday: t.weekday, mantra: t.mantra, planet: t.planet, gem: t.name, windows: this.muhurta(t) };
          await c.query('UPDATE order_items SET ritual_json=? WHERE id=?', [JSON.stringify(ritual), it.id]);
        } else if (it.item_type === 'course') {
          await c.query(`INSERT IGNORE INTO enrollments (user_id, course_id) VALUES (?,?)`, [order.user_id, it.item_id]);
        } else if (it.item_type === 'booking') {
          await c.query(`UPDATE bookings SET status='confirmed', hold_until=NULL, video_link=? WHERE id=?`, [`https://meet.jit.si/zenzicly-${randomBytes(6).toString('hex')}`, it.item_id]);
        } else if (it.item_type === 'product') {
          await c.query('UPDATE products SET stock=GREATEST(stock-?,0) WHERE id=?', [it.qty, it.item_id]);
        }
      }
      await c.query(`UPDATE orders SET status='paid', paid_at=UTC_TIMESTAMP() WHERE id=?`, [orderId]);
    });
  }
}

@Controller()
export class ShopController {
  constructor(private svc: ShopService, private db: Db) {}

  /** Hold a one-of-a-kind stone for 15 minutes. Atomic, so two buyers can never both get it. */
  @Post('cart/reserve')
  async reserve(@Body() b: { gemId: number; token: string }) {
    if (!b.token || b.token.length < 8 || b.token.length > 64) throw new BadRequestException('cart token missing');
    const until = new Date(Date.now() + HOLD_MIN * 60_000);
    const r = await this.db.exec(
      `UPDATE gems SET status='reserved', reserved_until=?, reserved_by=?
       WHERE id=? AND (status='available' OR (status='reserved' AND (reserved_until < UTC_TIMESTAMP() OR reserved_by=?)))`,
      [mysqlDate(until), b.token, b.gemId, b.token]);
    if (!r.affectedRows) throw new BadRequestException('Someone else is holding this stone right now');
    return { ok: true, reservedUntil: until.toISOString() };
  }

  @Post('cart/release')
  async release(@Body() b: { gemId: number; token: string }) {
    await this.db.exec(`UPDATE gems SET status='available', reserved_until=NULL, reserved_by=NULL WHERE id=? AND reserved_by=? AND status='reserved'`, [b.gemId, b.token]);
    return { ok: true };
  }

  /** Hydrate cart lines with live prices, so the client never decides what things cost. */
  @Post('cart/price')
  async price(@Body() b: { token: string; items: { type: string; id: number }[] }) {
    return { lines: await this.lines(b.items || [], b.token) };
  }

  private async lines(items: { type: string; id: number }[], token: string) {
    const out: any[] = [];
    for (const it of items.slice(0, 20)) {
      if (it.type === 'gem') {
        const g = await this.db.one<any>('SELECT id,title,slug,price_usd,status,reserved_by,reserved_until,hex_color FROM gems WHERE id=?', [it.id]);
        if (!g) continue;
        const mine = g.status === 'reserved' && g.reserved_by === token && new Date(g.reserved_until + 'Z') > new Date();
        out.push({ type: 'gem', id: g.id, title: g.title, slug: g.slug, price: g.price_usd, ok: mine, reservedUntil: g.reserved_until, physical: true, hex: g.hex_color });
      } else if (it.type === 'course') {
        const c = await this.db.one<any>('SELECT id,title,slug,price_usd FROM courses WHERE id=? AND status="published"', [it.id]);
        if (c) out.push({ type: 'course', id: c.id, title: c.title, slug: c.slug, price: c.price_usd, ok: true, physical: false });
      } else if (it.type === 'product') {
        const p = await this.db.one<any>('SELECT id,title,slug,price_usd,stock FROM products WHERE id=? AND active=1', [it.id]);
        if (p) out.push({ type: 'product', id: p.id, title: p.title, slug: p.slug, price: p.price_usd, ok: p.stock > 0, physical: true });
      } else if (it.type === 'booking') {
        const k = await this.db.one<any>('SELECT b.id, b.starts_at, b.hold_until, b.status, a.name, a.price_usd FROM bookings b JOIN astrologers a ON a.id=b.astrologer_id WHERE b.id=?', [it.id]);
        if (k) out.push({ type: 'booking', id: k.id, title: `Consultation with ${k.name}`, price: k.price_usd, ok: k.status === 'held' && new Date(k.hold_until + 'Z') > new Date(), reservedUntil: k.hold_until, physical: false });
      }
    }
    return out;
  }

  @UseGuards(AuthGuard) @Post('checkout')
  async checkout(@CurrentUser() u: AuthUser, @Body() b: any) {
    const lines = await this.lines(b.items || [], b.token);
    if (!lines.length) throw new BadRequestException('Your cart is empty');
    if (lines.some((l) => !l.ok)) throw new BadRequestException('A reservation has expired. Please review your cart.');
    if (lines.find((l) => l.type === 'booking') ) {
      for (const l of lines.filter((x) => x.type === 'booking')) {
        const owner = await this.db.one<any>('SELECT user_id FROM bookings WHERE id=?', [l.id]);
        if (owner?.user_id !== u.id) throw new BadRequestException('Booking mismatch');
      }
    }
    const physical = lines.some((l) => l.physical);
    if (physical && !(b.address?.line1 && b.address?.city && b.address?.country)) throw new BadRequestException('A shipping address is required');
    const owned = await this.db.q<any>('SELECT course_id FROM enrollments WHERE user_id=?', [u.id]);
    const clean = lines.filter((l) => !(l.type === 'course' && owned.some((o) => o.course_id === l.id)));
    if (!clean.length) throw new BadRequestException('You already own everything in this cart');
    const subtotal = clean.reduce((s, l) => s + Number(l.price), 0);
    const gemTotal = clean.filter((l) => l.type === 'gem').reduce((s, l) => s + Number(l.price), 0);
    const shipping = physical ? Math.round(Math.max(18, gemTotal * 0.012) * 100) / 100 : 0;
    const total = Math.round((subtotal + shipping) * 100) / 100;
    const number = 'ZZ-' + Date.now().toString(36).toUpperCase() + randomBytes(2).toString('hex').toUpperCase();
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const order = await this.db.tx(async (c) => {
      const [r]: any = await c.query(
        'INSERT INTO orders (number,user_id,subtotal,shipping,total,ship_to,payment_mode) VALUES (?,?,?,?,?,?,?)',
        [number, u.id, subtotal, shipping, total, physical ? JSON.stringify(b.address) : null, stripeKey ? 'live' : 'test']);
      for (const l of clean) await c.query('INSERT INTO order_items (order_id,item_type,item_id,title,unit_price) VALUES (?,?,?,?,?)', [r.insertId, l.type, l.id, l.title, l.price]);
      return { id: r.insertId, number };
    });
    if (stripeKey) {
      const origin = process.env.PUBLIC_URL || 'https://zenzicly.com';
      const form = new URLSearchParams({ mode: 'payment', success_url: `${origin}/me/orders/${number}?paid=1`, cancel_url: `${origin}/cart`, client_reference_id: String(order.id), customer_email: u.email });
      clean.forEach((l, i) => { form.set(`line_items[${i}][quantity]`, '1'); form.set(`line_items[${i}][price_data][currency]`, 'usd'); form.set(`line_items[${i}][price_data][unit_amount]`, String(Math.round(Number(l.price) * 100))); form.set(`line_items[${i}][price_data][product_data][name]`, l.title); });
      if (shipping) { const i = clean.length; form.set(`line_items[${i}][quantity]`, '1'); form.set(`line_items[${i}][price_data][currency]`, 'usd'); form.set(`line_items[${i}][price_data][unit_amount]`, String(Math.round(shipping * 100))); form.set(`line_items[${i}][price_data][product_data][name]`, 'Insured shipping'); }
      const res = await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { Authorization: `Bearer ${stripeKey}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: form });
      const j: any = await res.json();
      if (!j.url) throw new BadRequestException('Payment provider error');
      await this.db.exec('UPDATE orders SET payment_ref=? WHERE id=?', [j.id, order.id]);
      return { mode: 'live', url: j.url, number };
    }
    // Test mode: no real money moves. Add STRIPE_SECRET_KEY to .env to go live.
    await this.db.exec('UPDATE orders SET payment_ref=? WHERE id=?', ['TEST-' + randomBytes(4).toString('hex'), order.id]);
    await this.svc.fulfil(order.id);
    return { mode: 'test', number };
  }

  @HttpCode(200) @Post('shop/webhook')
  async webhook(@Req() req: any, @Headers('stripe-signature') sig: string) {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret || !sig || !req.rawBody) throw new BadRequestException();
    const parts = Object.fromEntries(sig.split(',').map((p) => p.split('=') as [string, string]));
    const expected = createHmac('sha256', secret).update(`${parts.t}.${req.rawBody.toString('utf8')}`).digest('hex');
    const a = Buffer.from(expected), bb = Buffer.from(parts.v1 || '');
    if (a.length !== bb.length || !timingSafeEqual(a, bb)) throw new BadRequestException('bad signature');
    const ev = JSON.parse(req.rawBody.toString('utf8'));
    if (ev.type === 'checkout.session.completed') await this.svc.fulfil(+ev.data.object.client_reference_id);
    return { received: true };
  }

  @UseGuards(AuthGuard) @Get('me/orders')
  orders(@CurrentUser() u: AuthUser) {
    return this.db.q('SELECT number,status,total,created_at,paid_at,tracking FROM orders WHERE user_id=? ORDER BY id DESC', [u.id]);
  }

  @UseGuards(AuthGuard) @Get('me/orders/:number')
  async order(@CurrentUser() u: AuthUser, @Param('number') n: string) {
    const o = await this.db.one<any>('SELECT * FROM orders WHERE number=? AND user_id=?', [n, u.id]);
    if (!o) throw new NotFoundException();
    const items = await this.db.q('SELECT item_type,item_id,title,unit_price,ritual_json FROM order_items WHERE order_id=?', [o.id]);
    return { order: o, items };
  }

  @UseGuards(AuthGuard) @Get('me/stones')
  stones(@CurrentUser() u: AuthUser) {
    return this.db.q(`SELECT i.title, i.ritual_json, o.number, o.paid_at, g.slug, COALESCE(g.hex_color,t.color_hex) hex FROM order_items i JOIN orders o ON o.id=i.order_id
      JOIN gems g ON g.id=i.item_id JOIN gem_types t ON t.id=g.gem_type_id WHERE o.user_id=? AND i.item_type='gem' AND o.status<>'cancelled' ORDER BY o.id DESC`, [u.id]);
  }
}
