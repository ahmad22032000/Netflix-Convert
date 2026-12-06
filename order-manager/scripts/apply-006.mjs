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
    const file = path.join(process.cwd(), 'supabase', 'migrations', '006_order_number_flexible.sql');
    const sql = fs.readFileSync(file, 'utf8');
    console.log('Menjalankan 006_order_number_flexible.sql...');
    await pool.query(sql);
    console.log('Migration 006 selesai.');
  } catch (err) {
    console.error('Gagal:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
