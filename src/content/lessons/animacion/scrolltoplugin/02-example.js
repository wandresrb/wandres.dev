import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollToPlugin);

// Un numero: pixeles desde arriba
gsap.to(window, { duration: 1, scrollTo: 400 });

// Texto de selector o elemento
gsap.to(window, { duration: 1, scrollTo: "#seccion-3" });

// La posicion maxima del documento
gsap.to(window, { duration: 1, scrollTo: "max" });

// Objeto, con las claves disponibles
gsap.to(window, {
  duration: 1,
  scrollTo: { y: "#seccion-3", offsetY: 80, autoKill: true },
  ease: "power2.inOut",
});
