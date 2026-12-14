// Equivalente a App\Service\ProductsService + ProductRepository::getFromCart
import { prisma } from '../lib/prisma.js';

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export const ProductsService = {
  getProducts() {
    return prisma.product.findMany({ orderBy: { id: 'asc' } });
  },

  getProduct(id) {
    return prisma.product.findUnique({ where: { id } });
  },

  toArray(product) {
    return { id: product.id, name: product.name, price: product.price, photo: product.photo };
  },

  // Producto + la cantidad que hay en el carro (0 si no está)
  toCartItem(product, cart) {
    return { ...this.toArray(product), quantity: cart.quantityOf(product.id) };
  },

  // ProductRepository::getFromCart(): todos los productos del carro en una sola consulta
  async getFromCart(cart) {
    const ids = Object.keys(cart.getCart()).map(Number);
    if (ids.length === 0) return [];
    return prisma.product.findMany({ where: { id: { in: ids } }, orderBy: { id: 'asc' } });
  },

  // Líneas del carro con su cantidad y el total
  async getCartSummary(cart) {
    const products = await this.getFromCart(cart);
    const items = products.map((p) => this.toCartItem(p, cart));
    const totalCart = round2(items.reduce((sum, i) => sum + i.price * i.quantity, 0));
    return { items, totalCart };
  },
};
