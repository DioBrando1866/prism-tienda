import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import session from 'express-session';
import nunjucks from 'nunjucks';

import { path as routePath, routeNameFor } from './routes.js';
import { csrf } from './middleware/csrf.js';
import { loadUser } from './middleware/auth.js';
import { CartService } from './services/CartService.js';
import { pages } from './routes/pages.js';
import { api } from './routes/api.js';
import { cart } from './routes/cart.js';
import { auth } from './routes/auth.js';
import { admin } from './routes/admin.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isProd = process.env.NODE_ENV === 'production';

export const app = express();

// ---- Plantillas (Nunjucks, sintaxis casi idéntica a Twig) ----
const env = nunjucks.configure(path.join(root, 'views'), { autoescape: true, express: app, noCache: !isProd });
env.addGlobal('path', routePath);                                   // {{ path('index') }}
env.addGlobal('asset', (p) => '/' + String(p).replace(/^\/+/, '')); // {{ asset('img/x.jpg') }}
env.addFilter('money', (n) => Number(n).toFixed(2));                // {{ price | money }}
app.set('view engine', 'njk');

// ---- Estáticos y parsers ----
app.use(express.static(path.join(root, 'public'), { index: false }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use((req, res, next) => { req.body ??= {}; next(); }); // Express 5 deja req.body sin definir si no hay cuerpo

// ---- Sesión (guarda el carro y el usuario) ----
if (isProd) app.set('trust proxy', 1);
if (isProd && !process.env.SESSION_SECRET) throw new Error('Define SESSION_SECRET en producción');
app.use(session({
  name: 'tienda.sid',
  secret: process.env.SESSION_SECRET ?? 'dev-only-secret',
  resave: false,
  saveUninitialized: true,
  cookie: { httpOnly: true, sameSite: 'lax', secure: isProd, maxAge: 1000 * 60 * 60 * 24 * 7 },
}));

// ---- Variables disponibles en todas las plantillas ----
app.use(csrf);
app.use(loadUser);
app.use((req, res, next) => {
  req.cart = new CartService(req.session);
  // En Twig era el servicio global `cart`: {{ cart.totalItems }}
  res.locals.cart = { totalItems: req.cart.totalItems() };
  res.locals.currentRoute = routeNameFor(req.path);
  next();
});

// ---- Rutas ----
app.use('/', pages);
app.use('/api/productos', api);
app.use('/cart', cart);
app.use('/', auth);
app.use('/admin', admin);

// ---- Errores ----
app.use((req, res) => {
  res.status(404).format({
    json: () => res.json([]),
    default: () => res.render('errors/error.njk', { status: 404, message: 'Page not found.' }),
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).format({
    json: () => res.json({ error: 'Internal server error' }),
    default: () => res.render('errors/error.njk', { status: 500, message: 'Something went wrong.' }),
  });
});
