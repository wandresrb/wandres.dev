const fallos = [];

gestor.onError = (url) => {
  fallos.push(url);
};

gestor.onLoad = () => {
  if (fallos.length === 0) return continuar();

  const criticos = fallos.filter((u) => manifiestoCritico.has(u));
  if (criticos.length > 0) {
    mostrarFallback('No se ha podido cargar la escena.');
  } else {
    // Faltan texturas secundarias: la escena funciona degradada
    continuar();
  }
};
