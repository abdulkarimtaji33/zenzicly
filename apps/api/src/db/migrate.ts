import * as mysql from 'mysql2/promise';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

export function dbConfig() {
  return {
    host: process.env.DB_HOST || '127.0.0.1',
    port: +(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'zenzicly',
    password: process.env.DB_PASS,
    database: process.env.DB_NAME || 'zenzicly',
  };
}

export async function migrate(conn: mysql.Connection) {
  await conn.query('CREATE TABLE IF NOT EXISTS _migrations (name VARCHAR(120) PRIMARY KEY, applied_at DATETIME DEFAULT CURRENT_TIMESTAMP)');
  const [rows] = await conn.query('SELECT name FROM _migrations');
  const done = new Set((rows as any[]).map((r) => r.name));
  const dir = join(__dirname, '..', '..', 'src', 'db', 'migrations');
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
    if (done.has(f)) continue;
    console.log('applying', f);
    await conn.query(readFileSync(join(dir, f), 'utf8'));
    await conn.query('INSERT INTO _migrations (name) VALUES (?)', [f]);
  }
}

if (require.main === module) {
  (async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('dotenv').config();
    const conn = await mysql.createConnection({ ...dbConfig(), multipleStatements: true });
    await migrate(conn);
    await conn.end();
    console.log('migrations ok');
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
