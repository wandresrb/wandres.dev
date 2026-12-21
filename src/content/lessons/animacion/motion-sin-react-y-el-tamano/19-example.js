const observador = new IntersectionObserver(async ([entrada], obs) => {
  if (!entrada.isIntersecting) return;
  obs.disconnect();
  const { animate } = await import("motion");
  animate(entrada.target.querySelectorAll(".item"), { opacity: [0, 1] }, { duration: 0.4 });
}, { rootMargin: "200px" });

observador.observe(document.querySelector("#galeria"));
