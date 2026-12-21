import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

// Punto en coordenadas del SVG, expresado en coordenadas del contenedor HTML
const punto = MotionPathPlugin.convertCoordinates(
  document.querySelector("svg"),
  document.querySelector(".panel"),
  { x: 50, y: 80 }
);

gsap.set(".marcador", { x: punto.x, y: punto.y });
