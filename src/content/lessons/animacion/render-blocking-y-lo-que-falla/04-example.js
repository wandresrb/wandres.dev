window.addEventListener('pageswap', (e) => {
  console.log('pageswap', {
    hayTransicion: Boolean(e.viewTransition),
    tipo: e.activation.navigationType,
    desde: e.activation.from?.url,
    hasta: e.activation.entry.url,
  });
});
