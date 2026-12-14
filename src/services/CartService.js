// Equivalente a App\Service\CartService.
// El carro se guarda en la sesión como un objeto { idProducto: cantidad }.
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

  // Sólo añadimos si no está ya en el carro
  add(id, quantity = 1) {
    const cart = this.getCart();
    if (!(id in cart)) cart[id] = quantity;
    this.#save(cart);
  }

  // Cambia la cantidad de un producto que ya está en el carro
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

  // Total de unidades (suma de cantidades): es lo que se muestra en la barra de navegación
  totalItems() {
    return Object.values(this.getCart()).reduce((sum, q) => sum + q, 0);
  }

  clear() {
    delete this.session[KEY];
  }
}
