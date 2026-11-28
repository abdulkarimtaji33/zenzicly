import { BadRequestException, Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { Db } from './db/db';
import { AuthGuard, AuthUser, CurrentUser, Roles } from './auth/auth';

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

@UseGuards(AuthGuard)
@Controller('admin')
export class AdminController {
  constructor(private db: Db) {}

  @Roles('shop_manager', 'content_editor') @Get('dashboard')
  async dash() {
    const one = (q: string) => this.db.one<any>(q);
    const [rev, orders, toShip, users, enroll, bookings, gems, failed] = await Promise.all([
      one(`SELECT COALESCE(SUM(total),0) v FROM orders WHERE status IN ('paid','processing','shipped','delivered')`),
      one(`SELECT COUNT(*) v FROM orders`),
      one(`SELECT COUNT(*) v FROM orders WHERE status IN ('paid','processing')`),
      one(`SELECT COUNT(*) v FROM users`),
      one(`SELECT COUNT(*) v FROM enrollments`),
      one(`SELECT COUNT(*) v FROM bookings WHERE status='confirmed' AND starts_at > UTC_TIMESTAMP()`),
      one(`SELECT COUNT(*) v FROM gems WHERE status='available'`),
      one(`SELECT COUNT(*) v FROM audit_log`),
    ]);
    const byLine = await this.db.q(`SELECT i.item_type, COUNT(*) n, SUM(i.unit_price) revenue FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.status<>'cancelled' GROUP BY i.item_type`);
    return { revenue: rev.v, orders: orders.v, toShip: toShip.v, users: users.v, enrollments: enroll.v, upcomingBookings: bookings.v, gemsInStock: gems.v, audit: failed.v, byLine };
  }

  @Roles('shop_manager') @Get('orders')
  orders() { return this.db.q(`SELECT o.number,o.status,o.total,o.created_at,o.tracking,u.email FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.id DESC LIMIT 200`); }

  @Roles('shop_manager') @Patch('orders/:number')
  async order(@Param('number') n: string, @Body() b: { status?: string; tracking?: string }, @CurrentUser() u: AuthUser) {
    const allowed = ['paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];
    if (b.status && !allowed.includes(b.status)) throw new BadRequestException('bad status');
    await this.db.exec('UPDATE orders SET status=COALESCE(?,status), tracking=COALESCE(?,tracking) WHERE number=?', [b.status ?? null, b.tracking ?? null, n]);
    await this.db.exec('INSERT INTO audit_log (user_id,action,detail) VALUES (?,?,?)', [u.id, 'order.update', JSON.stringify({ n, ...b })]);
    return { ok: true };
  }

  @Roles('shop_manager') @Get('gems')
  gems() { return this.db.q(`SELECT g.id,g.sku,g.slug,g.title,g.carat,g.price_usd,g.status,g.treatment,t.name type_name FROM gems g JOIN gem_types t ON t.id=g.gem_type_id ORDER BY g.id DESC LIMIT 300`); }

  @Roles('shop_manager') @Post('gems')
  async addGem(@Body() b: any, @CurrentUser() u: AuthUser) {
    const t = await this.db.one<any>('SELECT id,name FROM gem_types WHERE slug=?', [b.type]);
    if (!t) throw new BadRequestException('unknown gem type');
    if (!(+b.carat > 0) || !(+b.price > 0)) throw new BadRequestException('carat and price are required');
    if (!b.treatment) throw new BadRequestException('treatment disclosure is required');
    const sku = 'ZG-' + Date.now().toString(36).toUpperCase();
    const title = b.title || `${b.carat} ct ${t.name}`;
    const r = await this.db.exec(
      'INSERT INTO gems (gem_type_id,sku,slug,title,carat,dim_mm,cut,color_grade,clarity,origin,treatment,lab,certificate_no,price_usd,hex_color,description,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      [t.id, sku, slugify(title) + '-' + sku.slice(3).toLowerCase(), title, b.carat, b.dim_mm || null, b.cut || 'oval', b.color_grade || null, b.clarity || null, b.origin || null, b.treatment, b.lab || null, b.certificate_no || null, b.price, b.hex_color || null, b.description || null, b.status || 'available']);
    await this.db.exec('INSERT INTO audit_log (user_id,action,detail) VALUES (?,?,?)', [u.id, 'gem.create', JSON.stringify({ id: r.insertId })]);
    return { id: r.insertId, sku };
  }

  @Roles('shop_manager') @Patch('gems/:id')
  async patchGem(@Param('id') id: number, @Body() b: { status?: string; price?: number }, @CurrentUser() u: AuthUser) {
    if (b.status && !['draft', 'available', 'archived'].includes(b.status)) throw new BadRequestException('bad status');
    await this.db.exec('UPDATE gems SET status=COALESCE(?,status), price_usd=COALESCE(?,price_usd) WHERE id=?', [b.status ?? null, b.price ?? null, id]);
    await this.db.exec('INSERT INTO audit_log (user_id,action,detail) VALUES (?,?,?)', [u.id, 'gem.update', JSON.stringify({ id, ...b })]);
    return { ok: true };
  }

  @Roles('content_editor') @Get('courses')
  courses() { return this.db.q(`SELECT c.id,c.slug,c.title,c.science,c.price_usd,c.status,(SELECT COUNT(*) FROM lessons l WHERE l.course_id=c.id) lessons,(SELECT COUNT(*) FROM enrollments e WHERE e.course_id=c.id) students FROM courses c ORDER BY c.id`); }

  @Roles('content_editor') @Patch('courses/:id')
  async patchCourse(@Param('id') id: number, @Body() b: { status?: string; price?: number }) {
    if (b.status && !['draft', 'published'].includes(b.status)) throw new BadRequestException('bad status');
    await this.db.exec('UPDATE courses SET status=COALESCE(?,status), price_usd=COALESCE(?,price_usd) WHERE id=?', [b.status ?? null, b.price ?? null, id]);
    return { ok: true };
  }

  @Roles('admin') @Get('users')
  users() { return this.db.q('SELECT id,email,name,role,created_at,last_login_at FROM users ORDER BY id DESC LIMIT 300'); }

  @Roles('shop_manager') @Get('bookings')
  bookings() { return this.db.q(`SELECT b.id,b.starts_at,b.status,a.name astrologer,u.email FROM bookings b JOIN astrologers a ON a.id=b.astrologer_id JOIN users u ON u.id=b.user_id ORDER BY b.starts_at DESC LIMIT 200`); }

  @Roles('admin') @Get('audit')
  audit() { return this.db.q('SELECT a.id,a.action,a.detail,a.created_at,u.email FROM audit_log a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.id DESC LIMIT 100'); }
}
