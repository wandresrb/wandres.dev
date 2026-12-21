import { gsap } from "gsap";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);

// 1) Capturar
const estado = Flip.getState(".tarjeta");

// 2) Cambiar lo que sea: clases, orden, contenedor, estilos
document.querySelector(".panel").classList.toggle("expandido");

// 3) Animar desde el estado capturado hasta el actual
Flip.from(estado, { duration: 0.5, ease: "power2.inOut" });
