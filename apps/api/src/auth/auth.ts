import {
  BadRequestException, CanActivate, Body, Controller, ExecutionContext, Get, HttpCode, Injectable, Module,
  Patch, Post, Req, Res, SetMetadata, UnauthorizedException, UseGuards, createParamDecorator, ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Throttle } from '@nestjs/throttler';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { Db } from '../db/db';

export interface AuthUser { id: number; email: string; name: string; role: string }

const isProd = () => process.env.NODE_ENV === 'production';
const cookieBase = () => ({ httpOnly: true, secure: isProd(), sameSite: 'lax' as const });
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const dt = (d: Date) => d.toISOString().slice(0, 19).replace('T', ' ');

class RegisterDto {
  @IsEmail() email: string;
  @IsString() @MinLength(8) @MaxLength(100) password: string;
  @IsString() @MinLength(1) @MaxLength(120) name: string;
}
class LoginDto {
  @IsEmail() email: string;
  @IsString() @MaxLength(100) password: string;
}
class PrefsDto {
  @IsOptional() @IsString() @MaxLength(10) theme?: string;
  @IsOptional() sound_on?: boolean;
  @IsOptional() @IsString() @MaxLength(120) name?: string;
}

@Injectable()
export class AuthService {
  constructor(private db: Db, private jwt: JwtService) {}

  sign(u: { id: number; email: string; name: string; role: string }) {
    return this.jwt.sign({ sub: u.id, email: u.email, name: u.name, role: u.role }, { expiresIn: '15m' });
  }

  async issue(res: any, u: any, family?: string) {
    const at = this.sign(u);
    const rt = randomBytes(32).toString('hex');
    const fam = family ?? randomBytes(16).toString('hex');
    const exp = new Date(Date.now() + 30 * 86400_000);
    await this.db.exec('INSERT INTO refresh_tokens (user_id, token_hash, family, expires_at) VALUES (?,?,?,?)', [u.id, sha(rt), fam, dt(exp)]);
    res.cookie('zz_at', at, { ...cookieBase(), maxAge: 15 * 60_000, path: '/' });
    res.cookie('zz_rt', rt, { ...cookieBase(), maxAge: 30 * 86400_000, path: '/api/auth' });
  }

  async register(dto: RegisterDto, res: any) {
    const email = dto.email.toLowerCase();
    if (await this.db.one('SELECT id FROM users WHERE email=?', [email])) throw new BadRequestException('That email is already registered');
    const hash = await bcrypt.hash(dto.password, 11);
    const r = await this.db.exec('INSERT INTO users (email, password_hash, name) VALUES (?,?,?)', [email, hash, dto.name]);
    const u = { id: r.insertId, email, name: dto.name, role: 'customer' };
    await this.issue(res, u);
    return { user: u };
  }

  async login(dto: LoginDto, res: any) {
    const email = dto.email.toLowerCase();
    const u = await this.db.one<any>('SELECT * FROM users WHERE email=? AND deleted_at IS NULL', [email]);
    if (!u) { await bcrypt.compare(dto.password, '$2b$11$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali'); throw new UnauthorizedException('Wrong email or password'); }
    if (u.locked_until && new Date(u.locked_until + 'Z') > new Date()) throw new UnauthorizedException('Too many attempts. Try again in a few minutes.');
    const ok = await bcrypt.compare(dto.password, u.password_hash);
    if (!ok) {
      const fails = u.failed_logins + 1;
      await this.db.exec('UPDATE users SET failed_logins=?, locked_until=? WHERE id=?', [fails >= 5 ? 0 : fails, fails >= 5 ? dt(new Date(Date.now() + 15 * 60_000)) : null, u.id]);
      throw new UnauthorizedException('Wrong email or password');
    }
    await this.db.exec('UPDATE users SET failed_logins=0, locked_until=NULL, last_login_at=NOW() WHERE id=?', [u.id]);
    await this.issue(res, u);
    return { user: { id: u.id, email: u.email, name: u.name, role: u.role } };
  }

  async refresh(req: any, res: any) {
    const rt: string | undefined = req.cookies?.zz_rt;
    if (!rt) throw new UnauthorizedException();
    const row = await this.db.one<any>('SELECT * FROM refresh_tokens WHERE token_hash=?', [sha(rt)]);
    if (!row) throw new UnauthorizedException();
    if (row.revoked_at) {
      // reuse of a rotated token: revoke the whole family
      await this.db.exec('UPDATE refresh_tokens SET revoked_at=NOW() WHERE family=? AND revoked_at IS NULL', [row.family]);
      throw new UnauthorizedException('Session expired');
    }
    if (new Date(row.expires_at + 'Z') < new Date()) throw new UnauthorizedException();
    await this.db.exec('UPDATE refresh_tokens SET revoked_at=NOW() WHERE id=?', [row.id]);
    const u = await this.db.one<any>('SELECT id,email,name,role FROM users WHERE id=? AND deleted_at IS NULL', [row.user_id]);
    if (!u) throw new UnauthorizedException();
    await this.issue(res, u, row.family);
    return { user: u };
  }

  async logout(req: any, res: any) {
    const rt = req.cookies?.zz_rt;
    if (rt) await this.db.exec('UPDATE refresh_tokens SET revoked_at=NOW() WHERE token_hash=?', [sha(rt)]);
    res.clearCookie('zz_at', { path: '/' });
    res.clearCookie('zz_rt', { path: '/api/auth' });
    return { ok: true };
  }
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwt: JwtService, private reflector: Reflector) {}
  canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const optional = this.reflector.get<boolean>('optionalAuth', ctx.getHandler());
    const roles = this.reflector.get<string[]>('roles', ctx.getHandler());
    const token = req.cookies?.zz_at;
    let user: AuthUser | null = null;
    if (token) {
      try {
        const p: any = this.jwt.verify(token);
        user = { id: p.sub, email: p.email, name: p.name, role: p.role };
      } catch { /* expired */ }
    }
    if (!user && !optional) throw new UnauthorizedException();
    req.user = user;
    if (roles && user && !roles.includes(user.role) && user.role !== 'admin') throw new ForbiddenException();
    return true;
  }
}

export const Optional = () => SetMetadata('optionalAuth', true);
export const Roles = (...r: string[]) => SetMetadata('roles', r);
export const CurrentUser = createParamDecorator((_d, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().user as AuthUser | null);

@Controller('auth')
export class AuthController {
  constructor(private svc: AuthService, private db: Db) {}

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('register') register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res) { return this.svc.register(dto, res); }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(200) @Post('login') login(@Body() dto: LoginDto, @Res({ passthrough: true }) res) { return this.svc.login(dto, res); }

  @HttpCode(200) @Post('refresh') refresh(@Req() req, @Res({ passthrough: true }) res) { return this.svc.refresh(req, res); }
  @HttpCode(200) @Post('logout') logout(@Req() req, @Res({ passthrough: true }) res) { return this.svc.logout(req, res); }

  @UseGuards(AuthGuard) @Get('me')
  async me(@CurrentUser() u: AuthUser) {
    const row = await this.db.one('SELECT id,email,name,role,theme,sound_on,currency FROM users WHERE id=?', [u.id]);
    return { user: row };
  }

  @UseGuards(AuthGuard) @Patch('me')
  async prefs(@CurrentUser() u: AuthUser, @Body() b: PrefsDto) {
    if (b.theme && !['auto', 'dark', 'light'].includes(b.theme)) throw new BadRequestException('bad theme');
    await this.db.exec('UPDATE users SET theme=COALESCE(?,theme), sound_on=COALESCE(?,sound_on), name=COALESCE(?,name) WHERE id=?', [b.theme ?? null, b.sound_on === undefined ? null : b.sound_on ? 1 : 0, b.name ?? null, u.id]);
    return { ok: true };
  }
}

@Module({
  imports: [JwtModule.registerAsync({ useFactory: () => ({ secret: process.env.JWT_SECRET || 'dev-secret-change-me' }) })],
  providers: [AuthService, AuthGuard],
  controllers: [AuthController],
  exports: [AuthGuard, JwtModule],
})
export class AuthModule {}
