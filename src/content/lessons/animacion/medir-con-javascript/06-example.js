// Anima los cambios de tamano de un elemento que ya esta abierto.
function observarCrecimiento(el) {
  let anterior = el.getBoundingClientRect().height;

  const obs = new ResizeObserver(() => {
    const actual = el.getBoundingClientRect().height;
    if (Math.abs(actual - anterior) < 1) return;

    // Anima desde la altura anterior hasta la nueva, sin fijar height.
    el.animate(
      [{ height: `${anterior}px` }, { height: `${actual}px` }],
      { duration: 200, easing: 'ease-out' }
    );
    anterior = actual;
  });

  obs.observe(el);
  return () => obs.disconnect();
}
