const ORDEN = ['/', '/blog/', '/proyectos/', '/sobre-mi/'];

function sentido(desdeUrl, hastaUrl) {
  const i = ORDEN.indexOf(new URL(desdeUrl).pathname);
  const j = ORDEN.indexOf(new URL(hastaUrl).pathname);
  if (i === -1 || j === -1) return 'salto';
  return j > i ? 'adelante' : 'atras';
}

window.addEventListener('pageswap', (e) => {
  if (!e.viewTransition || !e.activation.from) return;
  e.viewTransition.types.add(
    sentido(e.activation.from.url, e.activation.entry.url)
  );
});

window.addEventListener('pagereveal', (e) => {
  if (!e.viewTransition || !navigation.activation.from) return;
  e.viewTransition.types.add(
    sentido(navigation.activation.from.url, location.href)
  );
});
