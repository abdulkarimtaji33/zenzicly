// One-off import of the legacy astrology app's users and saved charts.
// Usage: node dist/db/migrate-astrology.js /path/to/astrology-export.json
// Passwords are bcrypt hashes and stay valid, so nobody needs to reset anything.
import * as mysql from 'mysql2/promise';
import { readFileSync } from 'fs';
import { dbConfig } from './migrate';
import { ChartService } from '../chart';

async function main() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('dotenv').config();
  const data = JSON.parse(readFileSync(process.argv[2], 'utf8')) as { users: any[]; records: any[] };
  const db = await mysql.createConnection(dbConfig());
  const chart = new ChartService(null as never);
  const map = new Map<number, number>();
  let nu = 0, nr = 0, skipped = 0;
  for (const u of data.users) {
    const [ex]: any = await db.query('SELECT id FROM users WHERE email=?', [u.email.toLowerCase()]);
    if (ex.length) { map.set(u.id, ex[0].id); continue; }
    const name = u.email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
    const [r]: any = await db.query('INSERT INTO users (email,password_hash,name,role,email_verified_at) VALUES (?,?,?,?,NOW())', [u.email.toLowerCase(), u.password_hash, name, 'customer']);
    map.set(u.id, r.insertId); nu++;
  }
  for (const b of data.records) {
    const uid = map.get(b.user_id);
    if (!uid) { skipped++; continue; }
    try {
      const date = String(b.birthDate).slice(0, 10);
      const time = String(b.birthTime).slice(0, 5);
      const c = chart.compute({ date, time, lat: +b.latitude, lon: +b.longitude, tz: b.timezone || 'UTC', name: b.name });
      const [[n]]: any = await db.query('SELECT COUNT(*) c FROM birth_records WHERE user_id=?', [uid]);
      await db.query('INSERT INTO birth_records (user_id,name,birth_local,timezone,place_name,latitude,longitude,is_primary,chart_json) VALUES (?,?,?,?,?,?,?,?,?)',
        [uid, String(b.name).slice(0, 120), `${date} ${time}:00`, b.timezone || 'UTC', b.cityName, b.latitude, b.longitude, n.c === 0 ? 1 : 0, JSON.stringify({ ...c, place: b.cityName })]);
      nr++;
    } catch (e: any) { skipped++; console.warn('skip record', b.id, e.message); }
  }
  console.log(`users imported: ${nu}, charts imported: ${nr}, skipped: ${skipped}`);
  await db.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
