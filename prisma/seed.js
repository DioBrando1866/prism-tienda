// Datos de ejemplo: npm run seed
import 'dotenv/config';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/prisma.js';

const products = [
  { id: 1, name: 'Producto 1', price: 12.45, photo: 'product-1.png' },
  { id: 2, name: 'Producto 2', price: 10, photo: 'product-2.png' },
  { id: 3, name: 'Producto 3', price: 19.9, photo: 'product-3.png' },
  { id: 4, name: 'Producto 4', price: 7.5, photo: 'product-4.png' },
];
const team = [1, 2, 3, 4, 5].map((n) => ({ id: n, name: `Full Name ${n}`, designation: 'Designation', photo: `team-${n}.jpg` }));

for (const p of products) await prisma.product.upsert({ where: { id: p.id }, update: p, create: p });
for (const t of team) await prisma.team.upsert({ where: { id: t.id }, update: t, create: t });

const email = (process.env.ADMIN_EMAIL ?? 'admin@example.com').toLowerCase();
if (!(await prisma.user.findUnique({ where: { email } }))) {
  const password = process.env.ADMIN_PASSWORD ?? crypto.randomBytes(9).toString('base64url');
  await prisma.user.create({ data: { email, roles: ['ROLE_ADMIN'], password: await bcrypt.hash(password, 12) } });
  console.log(`Admin creado: ${email} / ${password}`);
}

console.log('Seed completado');
await prisma.$disconnect();
