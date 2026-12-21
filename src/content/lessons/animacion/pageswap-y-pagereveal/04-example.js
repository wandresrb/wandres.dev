window.addEventListener('pageswap', (e) => {
  if (!e.viewTransition) return;

  const desde = e.activation.from?.url;      // entrada actual del historial
  const hasta = e.activation.entry.url;      // entrada de destino
  const tipo  = e.activation.navigationType; // push, replace, traverse o reload

  console.log(tipo, desde, '->', hasta);
});
