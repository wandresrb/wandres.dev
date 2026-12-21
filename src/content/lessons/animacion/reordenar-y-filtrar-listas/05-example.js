const contenedor = document.querySelector(".galeria");

function filtrar(categoria) {
  const estado = Flip.getState(".pieza");

  gsap.utils.toArray(".pieza").forEach((pieza) => {
    const visible = categoria === "todo" || pieza.dataset.categoria === categoria;
    pieza.style.display = visible ? "" : "none";
  });

  Flip.from(estado, {
    duration: 0.5,
    ease: "power2.inOut",
    absolute: true,
    absoluteOnLeave: true,
    prune: true,
    stagger: 0.03,
    onEnter: (elementos) =>
      gsap.fromTo(elementos, { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.4 }),
    onLeave: (elementos) =>
      gsap.to(elementos, { autoAlpha: 0, scale: 0.85, duration: 0.3 }),
  });
}
