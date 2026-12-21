const [precio, ponerPrecio] = signal(100);
const [cantidad, ponerCantidad] = signal(2);
const total = computado(() => precio() * cantidad());

total.leer();          // primera lectura: calcula 200 y lo cachea
total.leer();          // segunda lectura: devuelve 200 de cache, no recalcula
ponerCantidad(3);      // marca total sucio, pero NO recalcula todavia
total.leer();          // ahora si: recalcula 300 bajo demanda
