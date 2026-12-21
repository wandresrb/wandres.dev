const ALTO_CABECERA = 72;

document.querySelectorAll('a[href^="#"]').forEach((enlace) => {
  enlace.addEventListener("click", (e) => {
    e.preventDefault();
    gsap.to(window, {
      duration: 0.8,
      ease: "power2.inOut",
      scrollTo: { y: enlace.getAttribute("href"), offsetY: ALTO_CABECERA + 16 },
    });
  });
});
