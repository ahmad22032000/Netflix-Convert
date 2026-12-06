import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';

function loadDatabaseUrl() {
  const envPath = path.join(process.cwd(), '.env.local');
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    if (trimmed.slice(0, eq).trim() === 'DATABASE_URL') return trimmed.slice(eq + 1).trim();
  }
  throw new Error('DATABASE_URL tidak ada di .env.local.');
}

async function main() {
  const pool = new Pool({ connectionString: loadDatabaseUrl() });
  try {
    const file = path.join(process.cwd(), 'supabase', 'migrations', '005_netflix_cookie_columns.sql');
    const sql = fs.readFileSync(file, 'utf8');
    console.log('Menjalankan 005_netflix_cookie_columns.sql...');
    await pool.query(sql);
    console.log('Migration 005 selesai.');

    const { rows } = await pool.query(`
      select column_name from information_schema.columns
       where table_schema='public' and table_name='orders'
         and column_name like 'netflix_cookie%' or (table_name='orders' and column_name in ('cookie_updated_at','cookie_updated_by'))
       order by column_name;
    `);
    console.log('Kolom cookie:', rows.map(r => r.column_name).join(', ') || '(tidak ada)');
  } catch (err) {
    console.error('Gagal:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
