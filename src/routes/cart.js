import { Router } from 'express';
import { ProductsService, round2 } from '../services/ProductsService.js';
import { path } from '../routes.js';

export const cart = Router();

const toId = (v) => (/^\d+$/.test(String(v ?? '')) ? Number(v) : -1); // -1 no existe => 404
const toQuantity = (v) => (/^\d+$/.test(String(v ?? '')) && Number(v) >= 1 ? Number(v) : null);

async function findProduct(id, res) {
  const product = id > 0 ? await ProductsService.getProduct(id) : null;
  if (!product) res.status(404).json([]);
  return product;
}

async function totals(req) {
  const { totalCart } = await ProductsService.getCartSummary(req.cart);
  return { totalItems: req.cart.totalItems(), totalCart };
}

cart.post('/add', async (req, res) => {
  const id = toId(req.body?.id);
  const product = await findProduct(id, res);
  if (!product) return;

  req.cart.add(id, 1);
  const data = { ...ProductsService.toCartItem(product, req.cart), ...(await totals(req)) };
  res.status(201).location(path('cart_get', { id })).json(data);
});

cart.patch('/update', async (req, res) => {
  const id = toId(req.body?.id);
  const quantity = toQuantity(req.body?.quantity);
  if (quantity === null) return res.status(400).json({ error: 'quantity must be an integer >= 1' });

  const product = await findProduct(id, res);
  if (!product) return;
  if (!req.cart.update(id, quantity)) return res.status(404).json([]);

  const item = ProductsService.toCartItem(product, req.cart);
  res.json({ ...item, subtotal: round2(item.price * item.quantity), ...(await totals(req)) });
});

cart.delete('/delete', async (req, res) => {
  const id = toId(req.body?.id);
  if (!req.cart.delete(id)) return res.status(404).json([]);
  res.json({ id, ...(await totals(req)) });
});

cart.get('/:id', async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) return next();
  const product = await findProduct(toId(req.params.id), res);
  if (!product) return;
  res.json({ ...ProductsService.toCartItem(product, req.cart), totalItems: req.cart.totalItems() });
});

cart.get('/', async (req, res) => {
  const { items, totalCart } = await ProductsService.getCartSummary(req.cart);
  res.render('cart/index.njk', { items, totalCart });
});
