function reglaDeDescuento() {
  if (esVip()) return 0.2;          // lee una senal, tres marcos de pila mas abajo
  if (unidades() > 10) return 0.1;
  return 0;
}

function precioFinal() {
  return base() * (1 - reglaDeDescuento());
}

const total = memo(() => precioFinal());   // teje aristas a base, esVip y quiza unidades
