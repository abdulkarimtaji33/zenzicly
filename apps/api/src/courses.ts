import { BadRequestException, Body, Controller, ForbiddenException, Get, NotFoundException, Param, Post, UseGuards } from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { Db } from './db/db';
import { AuthGuard, AuthUser, CurrentUser, Optional } from './auth/auth';

function signedVideo(videoId: string) {
  const host = process.env.BUNNY_HOST;
  const key = process.env.BUNNY_TOKEN_KEY;
  if (!host || !key) return null;
  const path = `/${videoId}/playlist.m3u8`;
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = createHash('sha256').update(key + path + exp).digest('base64').replace(/\n/g, '').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  return `https://${host}${path}?token=${token}&expires=${exp}`;
}

@Controller()
export class CoursesController {
  constructor(private db: Db) {}

  @Get('courses')
  list() {
    return this.db.q(`SELECT c.id,c.slug,c.title,c.subtitle,c.science,c.level,c.constellation,c.price_usd,c.instructor,
      (SELECT COUNT(*) FROM lessons l WHERE l.course_id=c.id) lesson_count,
      (SELECT COALESCE(SUM(duration_min),0) FROM lessons l WHERE l.course_id=c.id) minutes
      FROM courses c WHERE c.status='published' ORDER BY c.id`);
  }

  @UseGuards(AuthGuard) @Optional() @Get('courses/:slug')
  async one(@Param('slug') slug: string, @CurrentUser() u: AuthUser | null) {
    const c = await this.db.one<any>(`SELECT * FROM courses WHERE slug=? AND status='published'`, [slug]);
    if (!c) throw new NotFoundException();
    const lessons = await this.db.q<any>('SELECT id,position,title,kind,duration_min,is_preview,star_x,star_y FROM lessons WHERE course_id=? ORDER BY position', [c.id]);
    let enrolled = false, done: number[] = [], certificate: string | null = null;
    if (u) {
      enrolled = !!(await this.db.one('SELECT id FROM enrollments WHERE user_id=? AND course_id=?', [u.id, c.id]));
      done = (await this.db.q<any>('SELECT lesson_id FROM lesson_progress WHERE user_id=? AND completed_at IS NOT NULL AND lesson_id IN (SELECT id FROM lessons WHERE course_id=?)', [u.id, c.id])).map((r) => r.lesson_id);
      certificate = (await this.db.one<any>('SELECT code FROM certificates WHERE user_id=? AND course_id=?', [u.id, c.id]))?.code ?? null;
    }
    return { course: c, lessons, enrolled, done, certificate };
  }

  @UseGuards(AuthGuard) @Post('courses/:slug/enroll')
  async enroll(@Param('slug') slug: string, @CurrentUser() u: AuthUser) {
    const c = await this.db.one<any>(`SELECT id,price_usd FROM courses WHERE slug=? AND status='published'`, [slug]);
    if (!c) throw new NotFoundException();
    if (Number(c.price_usd) > 0) throw new BadRequestException('This course needs checkout');
    await this.db.exec('INSERT IGNORE INTO enrollments (user_id,course_id,source) VALUES (?,?,?)', [u.id, c.id, 'free']);
    return { ok: true };
  }

  /** Lesson content is only released to enrolled students (or as a free preview). */
  @UseGuards(AuthGuard) @Optional() @Get('courses/:slug/lessons/:pos')
  async lesson(@Param('slug') slug: string, @Param('pos') pos: number, @CurrentUser() u: AuthUser | null) {
    const c = await this.db.one<any>(`SELECT id FROM courses WHERE slug=? AND status='published'`, [slug]);
    if (!c) throw new NotFoundException();
    const l = await this.db.one<any>('SELECT * FROM lessons WHERE course_id=? AND position=?', [c.id, pos]);
    if (!l) throw new NotFoundException();
    const enrolled = u ? !!(await this.db.one('SELECT id FROM enrollments WHERE user_id=? AND course_id=?', [u.id, c.id])) : false;
    if (!l.is_preview && !enrolled) throw new ForbiddenException('Enroll to open this lesson');
    const quiz = l.quiz_json ? (typeof l.quiz_json === 'string' ? JSON.parse(l.quiz_json) : l.quiz_json) : null;
    const questions = quiz ? quiz.map((q: any) => ({ q: q.q, options: q.options })) : null; // answers never leave the server
    return {
      lesson: { id: l.id, position: l.position, title: l.title, kind: l.kind, duration_min: l.duration_min, body: l.body, video: l.video_id ? signedVideo(l.video_id) : null, questions },
      enrolled,
    };
  }

  @UseGuards(AuthGuard) @Post('courses/:slug/lessons/:pos/complete')
  async complete(@Param('slug') slug: string, @Param('pos') pos: number, @Body() b: { answers?: number[] }, @CurrentUser() u: AuthUser) {
    const c = await this.db.one<any>('SELECT id FROM courses WHERE slug=?', [slug]);
    if (!c) throw new NotFoundException();
    if (!(await this.db.one('SELECT id FROM enrollments WHERE user_id=? AND course_id=?', [u.id, c.id]))) throw new ForbiddenException();
    const l = await this.db.one<any>('SELECT * FROM lessons WHERE course_id=? AND position=?', [c.id, pos]);
    if (!l) throw new NotFoundException();
    let score: number | null = null;
    if (l.kind === 'quiz') {
      const quiz = typeof l.quiz_json === 'string' ? JSON.parse(l.quiz_json) : l.quiz_json;
      const ans = b.answers || [];
      const right = quiz.filter((q: any, i: number) => q.answer === ans[i]).length;
      score = Math.round((right / quiz.length) * 100);
      if (score < 60) return { passed: false, score, correct: quiz.map((q: any, i: number) => q.answer === ans[i]) };
    }
    await this.db.exec('INSERT INTO lesson_progress (user_id,lesson_id,completed_at,score) VALUES (?,?,UTC_TIMESTAMP(),?) ON DUPLICATE KEY UPDATE completed_at=COALESCE(completed_at,UTC_TIMESTAMP()), score=COALESCE(?,score)', [u.id, l.id, score, score]);
    const t = await this.db.one<any>(`SELECT (SELECT COUNT(*) FROM lessons WHERE course_id=?) total,
      (SELECT COUNT(*) FROM lesson_progress p JOIN lessons x ON x.id=p.lesson_id WHERE x.course_id=? AND p.user_id=? AND p.completed_at IS NOT NULL) done`, [c.id, c.id, u.id]);
    let certificate: string | null = null;
    if (t.done >= t.total) {
      await this.db.exec('UPDATE enrollments SET completed_at=COALESCE(completed_at,UTC_TIMESTAMP()) WHERE user_id=? AND course_id=?', [u.id, c.id]);
      const existing = await this.db.one<any>('SELECT code FROM certificates WHERE user_id=? AND course_id=?', [u.id, c.id]);
      certificate = existing?.code ?? randomBytes(6).toString('hex').toUpperCase();
      if (!existing) await this.db.exec('INSERT INTO certificates (code,user_id,course_id) VALUES (?,?,?)', [certificate, u.id, c.id]);
    }
    return { passed: true, score, done: t.done, total: t.total, certificate };
  }

  @Get('certificates/:code')
  async verify(@Param('code') code: string) {
    const r = await this.db.one(`SELECT ce.code, ce.issued_at, u.name student, c.title course, c.science, c.constellation FROM certificates ce
      JOIN users u ON u.id=ce.user_id JOIN courses c ON c.id=ce.course_id WHERE ce.code=?`, [code.toUpperCase()]);
    if (!r) throw new NotFoundException('No such certificate');
    return r;
  }

  @UseGuards(AuthGuard) @Get('me/learning')
  mine(@CurrentUser() u: AuthUser) {
    return this.db.q(`SELECT c.slug,c.title,c.science,c.constellation,e.started_at,e.completed_at,
      (SELECT COUNT(*) FROM lessons l WHERE l.course_id=c.id) total,
      (SELECT COUNT(*) FROM lesson_progress p JOIN lessons l ON l.id=p.lesson_id WHERE l.course_id=c.id AND p.user_id=e.user_id AND p.completed_at IS NOT NULL) done,
      (SELECT code FROM certificates ce WHERE ce.user_id=e.user_id AND ce.course_id=c.id) certificate
      FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.user_id=? ORDER BY e.id DESC`, [u.id]);
  }
}
