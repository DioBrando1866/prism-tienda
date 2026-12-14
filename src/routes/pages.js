import { Router } from 'express';
import { ProductsService } from '../services/ProductsService.js';
import { TeamService } from '../services/TeamService.js';

export const pages = Router();

pages.get('/', async (req, res) => {
  const [products, team] = await Promise.all([ProductsService.getProducts(), TeamService.getTeam()]);
  res.render('page/index.njk', { products, team });
});

pages.get('/about', async (req, res) => {
  res.render('page/about.njk', { team: await TeamService.getTeam() });
});

pages.get('/service', (req, res) => res.render('page/service.njk'));
pages.get('/testimonial', (req, res) => res.render('page/testimonial.njk'));
pages.get('/price', (req, res) => res.render('page/price.njk'));
pages.get('/contact', (req, res) => res.render('page/contact.njk'));

pages.get('/blog', (req, res) => res.render('blog/blog.njk'));
pages.get('/detail', (req, res) => res.render('blog/detail.njk'));

pages.get('/product', async (req, res) => {
  res.render('product/product.njk', { products: await ProductsService.getProducts() });
});
