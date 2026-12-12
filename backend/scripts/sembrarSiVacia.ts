/**
 * Se ejecuta al arrancar en Render.
 * - Si la base no tiene usuarios, carga los datos de ejemplo (prisma/seed.ts).
 * - Si ya tiene datos pero falta el usuario de demostración, lo crea.
 * Nunca borra datos existentes.
 */
import { execSync } from 'child_process';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const usuarios = await prisma.usuario.count();
  if (usuarios === 0) {
    console.log('Base vacía: cargando datos de ejemplo...');
    execSync('npx prisma db seed', { stdio: 'inherit' });
    return;
  }
  if (process.env.MODO_DEMO !== 'true') {
    console.log(`La base ya tiene ${usuarios} usuarios; no se cargan datos de ejemplo.`);
    return;
  }

  // Solo en la demo pública: si todavía tiene los datos de ejemplo antiguos (proyectos de software),
  // se recargan los nuevos (casos de agencia). Se reconoce por el proyecto de ejemplo antiguo.
  const antiguo = await prisma.proyecto.findFirst({ where: { nombre: 'App Móvil Fintech' } });
  if (antiguo) {
    console.log('Demo con datos de ejemplo antiguos: recargando los datos de ejemplo nuevos...');
    execSync('npx prisma db seed', { stdio: 'inherit' });
    return;
  }
  console.log(`La base ya tiene ${usuarios} usuarios; no se cargan datos de ejemplo.`);
  const correo = process.env.DEMO_CORREO || 'laura@sgpe.com';
  const existe = await prisma.usuario.findUnique({ where: { correo } });
  if (existe) return;

  // Contraseña aleatoria que nadie conoce: a este usuario solo se entra con el botón de demo
  const contrasena = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 12);
  await prisma.usuario.create({
    data: { nombre: 'Usuario Demo', correo, contrasena, rol: 'GERENTE', activo: true, estado: 'ACTIVO', emailVerificado: true },
  });
  console.log(`Usuario de demostración creado: ${correo}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
