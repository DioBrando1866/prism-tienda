// Nombres de ruta (como los `name:` de Symfony) -> URL. Se usan en las plantillas con path('nombre').
export const ROUTES = {
  index: '/',
  about: '/about',
  service: '/service',
  testimonial: '/testimonial',
  price: '/price',
  contact: '/contact',
  blog: '/blog',
  detail: '/detail',
  product: '/product',
  cart: '/cart',
  cart_add: '/cart/add',
  cart_get: '/cart/:id',
  cart_update: '/cart/update',
  cart_delete: '/cart/delete',
  'api-get-producto': '/api/productos/:id',
  app_login: '/login',
  app_logout: '/logout',
  app_register: '/register',
  admin: '/admin',
};

export function path(name, params = {}) {
  let url = ROUTES[name];
  if (!url) throw new Error(`Ruta desconocida: ${name}`);
  const rest = { ...params };
  url = url.replace(/:(\w+)/g, (_, key) => {
    const v = rest[key];
    delete rest[key];
    return encodeURIComponent(v);
  });
  const qs = new URLSearchParams(rest).toString();
  return qs ? `${url}?${qs}` : url;
}

// Nombre de la ruta actual (para marcar el enlace activo del menú)
export function routeNameFor(urlPath) {
  const p = urlPath.length > 1 ? urlPath.replace(/\/+$/, '') : urlPath;
  const top = '/' + p.split('/')[1];
  return Object.entries(ROUTES).find(([, u]) => u === p || (u !== '/' && u === top && !u.includes(':')))?.[0] ?? null;
}
