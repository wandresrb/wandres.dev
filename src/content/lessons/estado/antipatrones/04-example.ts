// Antipatron: el total vive en el estado y hay que recalcularlo a mano.
type Carrito = { lineas: Linea[]; total: number };
function anadir(c: Carrito, l: Linea): Carrito {
  return { lineas: [...c.lineas, l], total: c.total + l.precio }; // dos fuentes de verdad
}

// Correccion: el total se deriva de las lineas y no puede desincronizarse.
type CarritoSano = { lineas: Linea[] };
const total = (c: CarritoSano) => c.lineas.reduce((s, l) => s + l.precio, 0);
