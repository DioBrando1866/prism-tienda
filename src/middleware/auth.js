import { prisma } from '../lib/prisma.js';

// Carga el usuario de la sesión (equivalente a `app.user` en Twig)
export async function loadUser(req, res, next) {
  req.user = null;
  if (req.session.userId) {
    const u = await prisma.user.findUnique({ where: { id: req.session.userId } });
    if (u) {
      const roles = [...new Set([...(Array.isArray(u.roles) ? u.roles : []), 'ROLE_USER'])];
      req.user = { id: u.id, email: u.email, roles, isAdmin: roles.includes('ROLE_ADMIN') };
    } else {
      delete req.session.userId;
    }
  }
  res.locals.user = req.user;
  next();
}

// Equivalente a access_control: - { path: ^/admin, roles: ROLE_ADMIN }
export function requireAdmin(req, res, next) {
  if (!req.user) return res.redirect('/login');
  if (!req.user.isAdmin) {
    return res.status(403).render('errors/error.njk', { status: 403, message: 'Access denied.' });
  }
  next();
}
