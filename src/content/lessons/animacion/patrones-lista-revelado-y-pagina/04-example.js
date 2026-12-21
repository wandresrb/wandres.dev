const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)");

function ordenar(criterio) {
  const items = [...lista.children];
  const mutar = () => {
    items
      .sort((a, b) => a.dataset[criterio].localeCompare(b.dataset[criterio]))
      .forEach((el) => lista.append(el));
  };

  if (sinMovimiento.matches) {
    // Sustitucion, no supresion: un fundido corto de todo el contenedor
    // marca el antes y el despues sin ningun desplazamiento.
    lista.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 120 });
    mutar();
    return;
  }
  flip(items, mutar);
}
