import { Router } from 'express';
import { ProductsService } from '../services/ProductsService.js';

// Prefijo /api/productos (como #[Route(path:'/api/productos')])
export const api = Router();

api.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const product = Number.isInteger(id) ? await ProductsService.getProduct(id) : null;
  if (!product) return res.status(404).json([]);
  res.status(200).json(ProductsService.toArray(product));
});
