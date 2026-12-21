const revelables = document.querySelectorAll("[data-revelar]");
const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!sinMovimiento && "IntersectionObserver" in window) {
  // Solo ahora se oculta: sin JS, o con movimiento reducido, el contenido
  // esta visible desde el primer pintado.
  revelables.forEach((el) => el.setAttribute("data-oculto", ""));

  const obs = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      obs.unobserve(e.target);
      const anim = e.target.animate(
        [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
        { duration: 380, easing: "cubic-bezier(0, 0, 0.2, 1)", fill: "both" }
      );
      // Y se quita el estado en cuanto termina, para no dejar rastro.
      anim.finished.then(() => {
        anim.cancel();
        e.target.removeAttribute("data-oculto");
      });
    }
  }, { rootMargin: "0px 0px -10% 0px" });

  revelables.forEach((el) => obs.observe(el));
}
