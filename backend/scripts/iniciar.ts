/**
 * Arranque en Render.
 * Si DB_SCHEMA está definido, SGPE usa su propio esquema de PostgreSQL. Así comparte la base
 * con otros proyectos (por ejemplo, las tablas del esquema public) sin tocarlas nunca.
 */
import { execSync } from 'child_process';

const esquema = process.env.DB_SCHEMA;
const url = process.env.DATABASE_URL;
if (esquema && url && !/[?&]schema=/.test(url)) {
  process.env.DATABASE_URL = `${url}${url.includes('?') ? '&' : '?'}schema=${encodeURIComponent(esquema)}`;
}

execSync('npx prisma db push --skip-generate', { stdio: 'inherit', env: process.env });
execSync('npx tsx scripts/sembrarSiVacia.ts', { stdio: 'inherit', env: process.env });

import('../src/index');
