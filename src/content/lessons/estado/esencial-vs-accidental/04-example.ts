// Accidental: el total guardado junto a los items. Dos verdades que sincronizar.
const carrito = { items: [{ precio: 10 }, { precio: 25 }], total: 35 };
carrito.items.push({ precio: 5 }); // total ahora miente: dice 35, deberia ser 40

// Esencial mas derivado: los items son la fuente; el total se calcula.
const total = (items: { precio: number }[]) =>
  items.reduce((suma, it) => suma + it.precio, 0);
total(carrito.items); // siempre coherente, nada que mantener a mano
