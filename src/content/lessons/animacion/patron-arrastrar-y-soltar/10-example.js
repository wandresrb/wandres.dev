let levantado = null;

lista.addEventListener("keydown", (e) => {
  const asa = e.target.closest(".asa");
  if (!asa) return;
  const item = asa.closest(".item");

  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if (!levantado) {
      levantado = { item, origen: indice(item) };
      item.dataset.arrastrando = "";
      anunciar(`${texto(item)} levantado. Posición ${indice(item) + 1} de ${lista.children.length}. Usa las flechas para moverlo.`);
    } else {
      soltarTeclado();
    }
    return;
  }

  if (!levantado || levantado.item !== item) return;

  if (e.key === "Escape") {
    e.preventDefault();
    const hermanos = [...lista.children];
    const destino = hermanos[levantado.origen];
    moverConFlip(item, () => destino ? lista.insertBefore(item, destino) : lista.append(item));
    anunciar(`Movimiento cancelado. ${texto(item)} vuelve a la posición ${levantado.origen + 1}.`);
    delete item.dataset.arrastrando;
    levantado = null;
    asa.focus();
    return;
  }

  const paso = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
  if (!paso) return;
  e.preventDefault();

  const i = indice(item);
  const destino = i + paso;
  if (destino < 0 || destino >= lista.children.length) return;

  moverConFlip(item, () => {
    const referencia = [...lista.children][paso === -1 ? destino : destino + 1];
    referencia ? lista.insertBefore(item, referencia) : lista.append(item);
  });

  anunciar(`Posición ${indice(item) + 1} de ${lista.children.length}.`);
  asa.focus();
});

function soltarTeclado() {
  const item = levantado.item;
  delete item.dataset.arrastrando;
  anunciar(`${texto(item)} soltado en posición ${indice(item) + 1}.`);
  guardarOrden([...lista.children].map((el) => el.dataset.id));
  levantado = null;
}

function moverConFlip(item, mutar) {
  const elementos = [...lista.children];
  const antes = new Map(elementos.map((el) => [el, el.getBoundingClientRect().top]));
  mutar();
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducido) return;

  for (const el of elementos) {
    const delta = antes.get(el) - el.getBoundingClientRect().top;
    if (Math.abs(delta) < 0.5) continue;
    for (const a of el.getAnimations()) if (a.id === "orden") a.cancel();
    el.animate(
      [{ transform: `translateY(${delta}px)` }, { transform: "none" }],
      { duration: 180, easing: "cubic-bezier(0.4, 0, 0.2, 1)", id: "orden" }
    );
  }
}
