function terminar(e) {
  if (!arrastre || e.pointerId !== arrastre.puntero) return;
  const { item, asa, activo } = arrastre;
  arrastre = null;

  if (asa.hasPointerCapture(e.pointerId)) asa.releasePointerCapture(e.pointerId);
  if (!activo) return;                      // fue un clic, no un arrastre

  delete item.dataset.arrastrando;

  const anim = item.animate(
    [{ transform: item.style.transform || "none" }, { transform: "none" }],
    { duration: 250, easing: "cubic-bezier(0.2, 0.9, 0.3, 1)", fill: "both", id: "asentar" }
  );

  anim.finished.then(() => {
    anim.cancel();
    item.style.transform = "";
    item.style.willChange = "";            // se suelta la capa
  });

  anunciar(`${texto(item)} soltado en posición ${indice(item) + 1}.`);
  guardarOrden([...lista.children].map((el) => el.dataset.id));
}

lista.addEventListener("pointerup", terminar);
lista.addEventListener("pointercancel", terminar);
