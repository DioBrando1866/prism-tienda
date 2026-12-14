const KEY = '_cart';

export class CartService {
  constructor(session) {
    this.session = session;
  }

  getCart() {
    return this.session[KEY] ?? {};
  }

  #save(cart) {
    this.session[KEY] = cart;
  }

  add(id, quantity = 1) {
    const cart = this.getCart();
    if (!(id in cart)) cart[id] = quantity;
    this.#save(cart);
  }

  update(id, quantity) {
    const cart = this.getCart();
    if (!(id in cart)) return false;
    cart[id] = quantity;
    this.#save(cart);
    return true;
  }

  delete(id) {
    const cart = this.getCart();
    if (!(id in cart)) return false;
    delete cart[id];
    this.#save(cart);
    return true;
  }

  quantityOf(id) {
    return this.getCart()[id] ?? 0;
  }

  totalItems() {
    return Object.values(this.getCart()).reduce((sum, q) => sum + q, 0);
  }

  clear() {
    delete this.session[KEY];
  }
}
