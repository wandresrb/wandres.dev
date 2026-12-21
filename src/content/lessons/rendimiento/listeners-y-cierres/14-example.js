// 1. Reducir el ambito: lo pesado vive en su propia funcion.
function calcularTotal() {
  const enorme = new Array(1_000_000).fill('dato');
  return enorme.length;         // `enorme` muere al salir
}

function inicializar(elemento) {
  const total = calcularTotal();
  const contador = { valor: 0 };
  window.addEventListener('scroll', () => contador.valor++);
  return total;
}
