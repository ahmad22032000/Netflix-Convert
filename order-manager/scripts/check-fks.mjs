import fs from 'node:fs';
import { Pool } from 'pg';

function db() {
  for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const t = l.trim();
    if (!t || t.startsWith('#')) continue;
    const e = t.indexOf('=');
    if (e !== -1 && t.slice(0, e).trim() === 'DATABASE_URL') return t.slice(e + 1).trim();
  }
  throw new Error('no DATABASE_URL');
}

const pool = new Pool({ connectionString: db() });
const { rows } = await pool.query(
  "select conname, confdeltype from pg_constraint where conname in ('redemptions_order_id_fkey','activity_logs_order_id_fkey','service_updates_order_id_fkey')"
);
console.log(JSON.stringify(rows));
await pool.end();
