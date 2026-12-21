const secciones = gsap.utils.toArray(".seccion");

gsap.to(secciones, {
  xPercent: -100 * (secciones.length - 1),
  ease: "none",
  scrollTrigger: {
    trigger: ".carril",
    pin: true,
    scrub: 1,
    end: () => "+=" + document.querySelector(".carril").offsetWidth,
    snap: 1 / (secciones.length - 1),
  },
});
