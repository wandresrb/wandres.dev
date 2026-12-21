class RegistroDePaneles {
  #paneles = new Map(); // id -> WeakRef

  registrar(id, elemento) {
    this.#paneles.set(id, new WeakRef(elemento));
  }

  obtener(id) {
    const ref = this.#paneles.get(id);
    const el = ref?.deref();
    if (!el) {
      // El elemento se recolecto: limpiamos la entrada muerta.
      this.#paneles.delete(id);
      return null;
    }
    return el;
  }
}
