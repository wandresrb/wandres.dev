function reubicar(clienteY) {
  const item = arrastre.item;
  const hermanos = [...lista.children].filter((el) => el !== item);

  // A donde deberia ir segun el punto medio de cada hermano.
  let destino = null;
  for (const hermano of hermanos) {
    const caja = hermano.getBoundingClientRect();
    const medio = caja.top + caja.height / 2;
    if (clienteY < medio) { destino = hermano; break; }
  }

  const siguienteActual = item.nextElementSibling;
  if (destino === siguienteActual || destino === item) return;

  // FIRST de los hermanos, para animarlos con FLIP.
  const antes = new Map(hermanos.map((el) => [el, el.getBoundingClientRect().top]));
  const baseAntes = item.offsetTop;

  destino ? lista.insertBefore(item, destino) : lista.append(item);

  // Compensacion: la base se ha movido, asi que el desplazamiento acumulado
  // y el origen del gesto se corrigen en la misma cantidad. La posicion
  // visual, que es base mas dy, no cambia.
  const desplazamientoBase = item.offsetTop - baseAntes;
  arrastre.origenY += desplazamientoBase;
  arrastre.dy -= desplazamientoBase;
  item.style.transform = `translate3d(0, ${arrastre.dy}px, 0)`;

  // LAST, INVERT y PLAY para los hermanos que se han recolocado.
  for (const el of hermanos) {
    const delta = antes.get(el) - el.getBoundingClientRect().top;
    if (Math.abs(delta) < 0.5) continue;
    for (const a of el.getAnimations()) if (a.id === "orden") a.cancel();
    el.animate(
      [{ transform: `translateY(${delta}px)` }, { transform: "none" }],
      { duration: 180, easing: "cubic-bezier(0.4, 0, 0.2, 1)", id: "orden" }
    );
  }

  anunciar(`${texto(item)} en posición ${indice(item) + 1} de ${lista.children.length}.`);
}
