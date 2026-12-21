const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)");

export function navegar(actualizarDOM) {
  if (!document.startViewTransition || sinMovimiento.matches) {
    actualizarDOM();
    return;
  }
  document.startViewTransition(() => actualizarDOM());
}
