import * as mysql from 'mysql2/promise';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { writeFileSync } from 'fs';
import { dbConfig, migrate } from './migrate';
import { ASTROLOGERS, GEM_TYPES, PRODUCTS, TESTIMONIALS, makeArticles, makeGems, makeTarot } from './seed-data';
import { COURSES, CONSTELLATIONS } from './seed-courses';

async function main() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('dotenv').config();
  const db = await mysql.createConnection({ ...dbConfig(), multipleStatements: true });
  await migrate(db);
  const force = process.argv.includes('--force');
  const [[have]]: any = await db.query('SELECT COUNT(*) c FROM gem_types');
  if (have.c && !force) { console.log('already seeded (use --force to reseed catalogue)'); }
  else {
    if (force) {
      await db.query('SET FOREIGN_KEY_CHECKS=0; DELETE FROM order_items; DELETE FROM orders; DELETE FROM gems; DELETE FROM gem_types; DELETE FROM lessons; DELETE FROM courses; DELETE FROM products; DELETE FROM astrologers; DELETE FROM tarot_cards; DELETE FROM articles; DELETE FROM testimonials; SET FOREIGN_KEY_CHECKS=1;');
    }
    for (const t of GEM_TYPES) {
      await db.query('INSERT INTO gem_types (slug,name,sanskrit_name,planet,color_hex,hardness,refractive_index,finger,metal,weekday,mantra,min_carat_per_10kg,story,care) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        [t.slug, t.name, t.sanskrit, t.planet, t.hex, t.hard, t.ior, t.finger, t.metal, t.weekday, t.mantra, t.per10, t.story, t.care]);
    }
    const [types]: any = await db.query('SELECT id,slug FROM gem_types');
    const tid = Object.fromEntries(types.map((t: any) => [t.slug, t.id]));
    for (const g of makeGems()) {
      await db.query('INSERT INTO gems (gem_type_id,sku,slug,title,carat,dim_mm,cut,color_grade,clarity,origin,treatment,lab,certificate_no,price_usd,hex_color,description) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        [tid[g.type], g.sku, g.slug, g.title, g.carat, g.dim_mm, g.cut, g.color_grade, g.clarity, g.origin, g.treatment, g.lab, g.certificate_no, g.price, g.hex, g.description]);
    }
    for (const p of PRODUCTS) await db.query('INSERT INTO products (slug,title,kind,description,price_usd,stock) VALUES (?,?,?,?,?,?)', [p.slug, p.title, p.kind, p.description, p.price, p.stock]);
    for (const a of ASTROLOGERS) await db.query('INSERT INTO astrologers (slug,name,headline,bio,specialties,languages,rating,price_usd,minutes,timezone,start_hour,end_hour) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', [a.slug, a.name, a.headline, a.bio, JSON.stringify(a.specialties), JSON.stringify(a.languages), a.rating, a.price, a.minutes, a.timezone, a.start, a.end]);
    for (const c of makeTarot()) await db.query('INSERT INTO tarot_cards (id,name,arcana,suit,upright,reversed) VALUES (?,?,?,?,?,?)', [c.id, c.name, c.arcana, c.suit, c.upright, c.reversed]);
    for (const a of makeArticles()) await db.query('INSERT INTO articles (slug,title,excerpt,body,tag,planet) VALUES (?,?,?,?,?,?)', [a.slug, a.title, a.excerpt, a.body, a.tag, a.planet]);
    for (const t of TESTIMONIALS) await db.query('INSERT INTO testimonials (who,place,quote) VALUES (?,?,?)', [t.who, t.place, t.quote]);
    for (const c of COURSES) {
      const [r]: any = await db.query('INSERT INTO courses (slug,title,subtitle,science,level,constellation,description,outcomes,price_usd,instructor) VALUES (?,?,?,?,?,?,?,?,?,?)',
        [c.slug, c.title, c.subtitle, c.science, c.level, c.constellation, c.description, JSON.stringify(c.outcomes), c.price, c.instructor]);
      const pts = CONSTELLATIONS[c.constellation];
      for (let i = 0; i < c.lessons.length; i++) {
        const l = c.lessons[i];
        const isQuiz = i === c.lessons.length - 1;
        await db.query('INSERT INTO lessons (course_id,position,title,kind,duration_min,body,is_preview,star_x,star_y,quiz_json) VALUES (?,?,?,?,?,?,?,?,?,?)',
          [r.insertId, i + 1, l.title, isQuiz ? 'quiz' : 'reading', isQuiz ? 5 : 6 + (i % 3) * 2, l.body, i === 0 ? 1 : 0, pts[i][0], pts[i][1], isQuiz ? JSON.stringify(c.quiz) : null]);
      }
    }
    console.log('catalogue seeded');
  }

  // Role logins (passwords are generated once and written to a local file, never committed).
  const creds: string[] = [];
  const roles: [string, string, string][] = [
    ['admin@zenzicly.test', 'Zen Admin', 'admin'], ['shop@zenzicly.test', 'Shop Manager', 'shop_manager'],
    ['editor@zenzicly.test', 'Content Editor', 'content_editor'], ['astrologer@zenzicly.test', 'Meera Iyer', 'astrologer'],
    ['seeker@zenzicly.test', 'Sample Seeker', 'customer'],
  ];
  for (const [email, name, role] of roles) {
    const [[ex]]: any = await db.query('SELECT id FROM users WHERE email=?', [email]);
    if (ex) continue;
    const pw = randomBytes(9).toString('base64').replace(/[+/=]/g, 'x');
    await db.query('INSERT INTO users (email,password_hash,name,role,email_verified_at) VALUES (?,?,?,?,NOW())', [email, await bcrypt.hash(pw, 11), name, role]);
    creds.push(`${role}\t${email}\t${pw}`);
  }
  if (creds.length) {
    const file = process.env.SEED_CREDS_FILE || 'seed-credentials.local.txt';
    writeFileSync(file, creds.join('\n') + '\n');
    console.log('wrote credentials to', file);
  }
  // sample data for the seeker: a saved chart, an enrolment with progress
  const [[sk]]: any = await db.query(`SELECT id FROM users WHERE email='seeker@zenzicly.test'`);
  const [[has]]: any = await db.query('SELECT COUNT(*) c FROM enrollments WHERE user_id=?', [sk.id]);
  if (!has.c) {
    const [[course]]: any = await db.query(`SELECT id FROM courses WHERE slug='vedic-astrology-foundations'`);
    await db.query('INSERT INTO enrollments (user_id,course_id,source) VALUES (?,?,?)', [sk.id, course.id, 'seed']);
    const [ls]: any = await db.query('SELECT id FROM lessons WHERE course_id=? ORDER BY position LIMIT 3', [course.id]);
    for (const l of ls) await db.query('INSERT IGNORE INTO lesson_progress (user_id,lesson_id,completed_at) VALUES (?,?,NOW())', [sk.id, l.id]);
  }
  await db.end();
  console.log('seed ok');
}
main().catch((e) => { console.error(e); process.exit(1); });
