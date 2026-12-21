const crearLWW = (valor, sello) => ({ valor, sello });

function asignarLWW(reloj, valor) {
  return { valor, sello: sellar(reloj) };
}

// Conmutativa, asociativa e idempotente porque el orden es total y estricto
function fusionarLWW(a, b) {
  return menor(a.sello, b.sello) ? b : a;
}

const leerLWW = (reg) => reg.valor;
