import crypto from 'node:crypto';

// Token CSRF guardado en la sesión. Se envía en el campo `_csrf` de los formularios
// o en la cabecera `X-CSRF-Token` de las peticiones fetch/ajax.
export function csrf(req, res, next) {
  req.session.csrfToken ??= crypto.randomBytes(24).toString('hex');
  res.locals.csrfToken = req.session.csrfToken;

  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const sent = req.get('x-csrf-token') ?? req.body?._csrf ?? '';
  const a = Buffer.from(String(sent));
  const b = Buffer.from(req.session.csrfToken);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(403).format({
      json: () => res.json({ error: 'Invalid CSRF token' }),
      default: () => res.render('errors/error.njk', { status: 403, message: 'Invalid CSRF token. Reload the page and try again.' }),
    });
  }
  next();
}
