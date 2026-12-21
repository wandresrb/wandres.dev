import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

gsap.registerPlugin(DrawSVGPlugin);

// Dibujar desde nada hasta el trazo completo
gsap.from("#firma path", {
  drawSVG: 0,
  duration: 1.6,
  ease: "power1.inOut",
  stagger: 0.15,
});
