import { gsap } from "gsap";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);

const contenedor = document.querySelector(".contenedor");
const tarjetas = gsap.utils.toArray(".tarjeta");

document.querySelector("#cambiar").addEventListener("click", () => {
  const estado = Flip.getState(tarjetas);

  contenedor.classList.toggle("cuadricula");
  contenedor.classList.toggle("lista");

  Flip.from(estado, {
    duration: 0.6,
    ease: "power2.inOut",
    stagger: 0.03,
    absolute: true,
  });
});
