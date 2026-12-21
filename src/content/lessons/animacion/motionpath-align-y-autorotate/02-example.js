import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

// 1) Un elemento path del documento
gsap.to(".nave", { duration: 4, motionPath: "#ruta" });

// 2) Datos de path crudos
gsap.to(".nave", { duration: 4, motionPath: "M9,100c0,0,18-41,49-65" });

// 3) Un array de puntos
gsap.to(".nave", {
  duration: 4,
  motionPath: [{ x: 0, y: 0 }, { x: 120, y: -60 }, { x: 240, y: 40 }, { x: 360, y: 0 }],
});
