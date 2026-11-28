import { Global, Injectable, Module } from '@nestjs/common';
import * as mysql from 'mysql2/promise';
import { dbConfig } from './migrate';

@Injectable()
export class Db {
  pool = mysql.createPool({ ...dbConfig(), connectionLimit: 8, dateStrings: true, decimalNumbers: true, timezone: 'Z' });

  async q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    const [rows] = await this.pool.query(sql, params);
    return rows as T[];
  }
  async one<T = any>(sql: string, params: any[] = []): Promise<T | null> {
    const rows = await this.q<T>(sql, params);
    return rows[0] ?? null;
  }
  async exec(sql: string, params: any[] = []) {
    const [res] = await this.pool.query(sql, params);
    return res as mysql.ResultSetHeader;
  }
  async tx<T>(fn: (c: mysql.PoolConnection) => Promise<T>): Promise<T> {
    const c = await this.pool.getConnection();
    try {
      await c.beginTransaction();
      const r = await fn(c);
      await c.commit();
      return r;
    } catch (e) {
      await c.rollback();
      throw e;
    } finally {
      c.release();
    }
  }
}

@Global()
@Module({ providers: [Db], exports: [Db] })
export class DbModule {}
