const haySoporte = CSS.supports("animation-timeline: view()");
const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!haySoporte && !sinMovimiento && "IntersectionObserver" in window) {
  const elementos = document.querySelectorAll("[data-revelar]");

  // La ocultacion la pone JavaScript, no el CSS: si esta linea no se
  // ejecuta, el contenido simplemente esta visible.
  for (const el of elementos) el.style.opacity = "0";

  const obs = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        obs.unobserve(e.target);
        const anim = e.target.animate(
          [
            { opacity: 0, transform: "translateY(24px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 400, easing: "cubic-bezier(0, 0, 0.2, 1)", fill: "both" }
        );
        // Se limpia el rastro para no dejar estilo en linea ni animacion viva.
        anim.finished.then(() => {
          anim.cancel();
          e.target.style.opacity = "";
        });
      }
    },
    { rootMargin: "0px 0px -10% 0px" }
  );

  for (const el of elementos) obs.observe(el);
}
