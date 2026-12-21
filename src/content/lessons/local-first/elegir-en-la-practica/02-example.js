// Un canal adversario de veinte lineas vale mas que cualquier diagrama
function canalHostil({ perdida = 0.1, duplicado = 0.1, retraso = 500 }) {
  return (mensaje, entregar) => {
    if (Math.random() < perdida) return;              // se pierde y nadie avisa
    const veces = Math.random() < duplicado ? 2 : 1;  // duplicado silencioso
    for (let i = 0; i < veces; i++) {
      setTimeout(() => entregar(mensaje), Math.random() * retraso); // reordena
    }
  };
}
