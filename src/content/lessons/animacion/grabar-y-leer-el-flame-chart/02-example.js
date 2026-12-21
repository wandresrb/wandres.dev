performance.mark("apertura-inicio");
abrirPanel();
requestAnimationFrame(() => requestAnimationFrame(() => {
  performance.mark("apertura-fin");
  performance.measure("apertura del panel", "apertura-inicio", "apertura-fin");
}));
