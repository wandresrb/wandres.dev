const carril = document.querySelector(".carril");
const paneles = gsap.utils.toArray(".panel");
const anchoPanel = paneles[0].offsetWidth;
const maximo = -(carril.scrollWidth - carril.parentElement.offsetWidth);

const [arrastrable] = Draggable.create(carril, {
  type: "x",
  bounds: { minX: maximo, maxX: 0 },
  inertia: true,
  throwResistance: 1800,
  edgeResistance: 0.85,
  snap: {
    x: (valor) => gsap.utils.clamp(maximo, 0, Math.round(valor / anchoPanel) * anchoPanel),
  },
  onThrowComplete: () => {
    const indice = Math.round(-arrastrable.x / anchoPanel);
    document.querySelectorAll(".punto").forEach((p, i) => {
      p.classList.toggle("activo", i === indice);
    });
  },
});
