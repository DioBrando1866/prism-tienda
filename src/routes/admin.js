import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAdmin } from '../middleware/auth.js';

// Sustituto sencillo de EasyAdmin: CRUD de Team y Product protegido con ROLE_ADMIN.
// (Para explorar la base de datos con interfaz gráfica: `npm run studio`)
export const admin = Router();
admin.use(requireAdmin);

const RESOURCES = {
  team: {
    key: 'team', label: 'Team', model: 'team',
    fields: [
      { name: 'name', label: 'Name', type: 'text' },
      { name: 'photo', label: 'Photo (file in /img)', type: 'text' },
      { name: 'designation', label: 'Designation', type: 'text' },
    ],
  },
  product: {
    key: 'product', label: 'Product', model: 'product',
    fields: [
      { name: 'name', label: 'Name', type: 'text' },
      { name: 'photo', label: 'Photo (file in /img)', type: 'text' },
      { name: 'price', label: 'Price', type: 'number' },
    ],
  },
};
const resources = Object.values(RESOURCES);

function resourceFor(req, res, next) {
  const r = RESOURCES[req.params.resource];
  if (!r) return next('route');
  req.resource = r;
  next();
}

// Lee y valida el formulario según los campos del recurso
function parse(resource, body) {
  const data = {};
  const errors = [];
  for (const f of resource.fields) {
    const raw = String(body[f.name] ?? '').trim();
    if (raw === '') { errors.push(`${f.label} is required`); continue; }
    if (raw.length > 255) { errors.push(`${f.label} is too long`); continue; }
    if (f.type === 'number') {
      const n = Number(raw.replace(',', '.'));
      if (!Number.isFinite(n) || n < 0) { errors.push(`${f.label} must be a positive number`); continue; }
      data[f.name] = n;
    } else {
      data[f.name] = raw;
    }
  }
  return { data, errors };
}

const idOf = (req) => (/^\d+$/.test(req.params.id) ? Number(req.params.id) : -1);

// /admin redirige a Team, como el DashboardController original
admin.get('/', (req, res) => res.redirect('/admin/team'));

admin.get('/:resource', resourceFor, async (req, res) => {
  const rows = await prisma[req.resource.model].findMany({ orderBy: { id: 'asc' } });
  res.render('admin/list.njk', { resource: req.resource, resources, rows });
});

admin.get('/:resource/new', resourceFor, (req, res) => {
  res.render('admin/form.njk', { resource: req.resource, row: {}, errors: [] });
});

admin.post('/:resource/new', resourceFor, async (req, res) => {
  const { data, errors } = parse(req.resource, req.body);
  if (errors.length) return res.status(422).render('admin/form.njk', { resource: req.resource, row: req.body, errors });
  await prisma[req.resource.model].create({ data });
  res.redirect(`/admin/${req.resource.key}`);
});

admin.get('/:resource/:id/edit', resourceFor, async (req, res) => {
  const row = await prisma[req.resource.model].findUnique({ where: { id: idOf(req) } });
  if (!row) return res.status(404).render('errors/error.njk', { status: 404, message: 'Not found.' });
  res.render('admin/form.njk', { resource: req.resource, row, errors: [] });
});

admin.post('/:resource/:id/edit', resourceFor, async (req, res) => {
  const id = idOf(req);
  const { data, errors } = parse(req.resource, req.body);
  if (errors.length) return res.status(422).render('admin/form.njk', { resource: req.resource, row: { ...req.body, id }, errors });
  const result = await prisma[req.resource.model].updateMany({ where: { id }, data });
  if (!result.count) return res.status(404).render('errors/error.njk', { status: 404, message: 'Not found.' });
  res.redirect(`/admin/${req.resource.key}`);
});

admin.post('/:resource/:id/delete', resourceFor, async (req, res) => {
  await prisma[req.resource.model].deleteMany({ where: { id: idOf(req) } });
  res.redirect(`/admin/${req.resource.key}`);
});
