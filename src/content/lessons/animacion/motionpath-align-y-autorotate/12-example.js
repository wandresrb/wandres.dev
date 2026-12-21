import { MotionPathHelper } from "gsap/MotionPathHelper";
gsap.registerPlugin(MotionPathPlugin, MotionPathHelper);

const t = gsap.to(".nave", {
  duration: 4,
  motionPath: { path: "#ruta", align: "#ruta", alignOrigin: [0.5, 0.5], autoRotate: true },
});

MotionPathHelper.create(t);   // solo durante el desarrollo
