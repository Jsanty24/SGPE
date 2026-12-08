/**
 * Se ejecuta al arrancar en Render: si la base no tiene usuarios, carga los datos de ejemplo.
 * Nunca borra datos existentes.
 */
import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const usuarios = await prisma.usuario.count();
  if (usuarios > 0) {
    console.log(`La base ya tiene ${usuarios} usuarios; no se cargan datos de ejemplo.`);
    return;
  }
  console.log('Base vacía: cargando datos de ejemplo...');
  execSync('npx prisma db seed', { stdio: 'inherit' });
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
