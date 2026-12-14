// Da el rol ROLE_ADMIN a un usuario ya registrado:  npm run make-admin -- usuario@correo.com
import { prisma } from '../src/lib/prisma.js';

const email = process.argv[2]?.toLowerCase();
if (!email) {
  console.error('Uso: npm run make-admin -- usuario@correo.com');
  process.exit(1);
}
const user = await prisma.user.findUnique({ where: { email } });
if (!user) {
  console.error(`No existe ningún usuario con el email ${email}`);
  process.exit(1);
}
const roles = [...new Set([...(Array.isArray(user.roles) ? user.roles : []), 'ROLE_ADMIN'])];
await prisma.user.update({ where: { id: user.id }, data: { roles } });
console.log(`${email} ahora es ROLE_ADMIN`);
await prisma.$disconnect();
