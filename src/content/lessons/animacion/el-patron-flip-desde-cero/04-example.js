// Lo mismo que la funcion manual, con el plugin
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);

const estado = Flip.getState(".tarjeta");
destino.appendChild(tarjeta);
Flip.from(estado, { duration: 0.4, ease: "power2.inOut" });
