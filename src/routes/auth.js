import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';

export const auth = Router();

// Regenerar el id de sesión al hacer login evita "session fixation",
// pero hay que conservar el carro (Symfony también lo conserva).
function logIn(req, user, done) {
  const keep = { _cart: req.session._cart };
  req.session.regenerate((err) => {
    if (err) return done(err);
    if (keep._cart) req.session._cart = keep._cart;
    req.session.userId = user.id;
    req.session.save(done);
  });
}

auth.get('/login', (req, res) => {
  res.render('security/login.njk', { lastUsername: '', error: null });
});

auth.post('/login', async (req, res, next) => {
  const email = String(req.body.email ?? '').trim().toLowerCase();
  const password = String(req.body.password ?? '');
  const user = await prisma.user.findUnique({ where: { email } });
  // Symfony guarda hashes bcrypt ($2y$) y bcryptjs los entiende
  const ok = user && (await bcrypt.compare(password, user.password));
  if (!ok) {
    return res.status(401).render('security/login.njk', { lastUsername: email, error: 'Invalid credentials.' });
  }
  logIn(req, user, (err) => (err ? next(err) : res.redirect('/')));
});

// Symfony usaba GET /logout; mantenemos el mismo enlace
auth.get('/logout', (req, res, next) => {
  const keep = req.session._cart;
  req.session.regenerate((err) => {
    if (err) return next(err);
    if (keep) req.session._cart = keep;
    res.redirect('/');
  });
});

auth.get('/register', (req, res) => {
  res.render('registration/register.njk', { errors: [], values: {} });
});

auth.post('/register', async (req, res, next) => {
  const email = String(req.body.email ?? '').trim().toLowerCase();
  const plainPassword = String(req.body.plainPassword ?? '');
  const errors = [];

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) errors.push('Please enter a valid email.');
  if (plainPassword.length === 0) errors.push('Please enter a password');
  else if (plainPassword.length < 6) errors.push('Your password should be at least 6 characters');
  if (!req.body.agreeTerms) errors.push('You should agree to our terms.');
  if (!errors.length && (await prisma.user.findUnique({ where: { email } }))) {
    errors.push('There is already an account with this email');
  }

  if (errors.length) {
    return res.status(422).render('registration/register.njk', { errors, values: { email } });
  }

  const user = await prisma.user.create({
    data: { email, roles: [], password: await bcrypt.hash(plainPassword, 12) },
  });
  logIn(req, user, (err) => (err ? next(err) : res.redirect('/')));
});
