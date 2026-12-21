const contenedor = document.querySelector("#tarjeta-7");

const ctx = gsap.context(() => {
  // ".titulo" busca SOLO dentro de #tarjeta-7
  gsap.from(".titulo", { autoAlpha: 0, y: 20 });
  gsap.from(".cuerpo p", { autoAlpha: 0, stagger: 0.05 });
}, contenedor);
