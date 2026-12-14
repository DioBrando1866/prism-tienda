import { Router } from 'express';
import { ProductsService, round2 } from '../services/ProductsService.js';
import { path } from '../routes.js';

// Prefijo /cart (como #[Route(path:'/cart')])
export const cart = Router();

const toId = (v) => (/^\d+$/.test(String(v ?? '')) ? Number(v) : -1); // -1 no existe => 404
const toQuantity = (v) => (/^\d+$/.test(String(v ?? '')) && Number(v) >= 1 ? Number(v) : null);

// Devuelve el producto o responde 404 con []
async function findProduct(id, res) {
  const product = id > 0 ? await ProductsService.getProduct(id) : null;
  if (!product) res.status(404).json([]);
  return product;
}

// Datos que el frontend necesita para refrescar totales
async function totals(req) {
  const { totalCart } = await ProductsService.getCartSummary(req.cart);
  return { totalItems: req.cart.totalItems(), totalCart };
}

// POST /cart/add  -> añade 1 unidad (si no estaba) y devuelve el producto con su cantidad
cart.post('/add', async (req, res) => {
  const id = toId(req.body?.id);
  const product = await findProduct(id, res);
  if (!product) return;

  req.cart.add(id, 1);
  const data = { ...ProductsService.toCartItem(product, req.cart), ...(await totals(req)) };
  res.status(201).location(path('cart_get', { id })).json(data);
});

// PATCH /cart/update  { id, quantity }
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

// DELETE /cart/delete  { id }
cart.delete('/delete', async (req, res) => {
  const id = toId(req.body?.id);
  if (!req.cart.delete(id)) return res.status(404).json([]);
  res.json({ id, ...(await totals(req)) });
});

// GET /cart/:id  -> el producto tal y como está en el carro
cart.get('/:id', async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) return next(); // requirements: ['id' => '\d+']
  const product = await findProduct(toId(req.params.id), res);
  if (!product) return;
  res.json({ ...ProductsService.toCartItem(product, req.cart), totalItems: req.cart.totalItems() });
});

// GET /cart  -> página con el contenido del carro
cart.get('/', async (req, res) => {
  const { items, totalCart } = await ProductsService.getCartSummary(req.cart);
  res.render('cart/index.njk', { items, totalCart });
});
