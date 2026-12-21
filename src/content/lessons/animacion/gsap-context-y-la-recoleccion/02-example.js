import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const ctx = gsap.context(() => {
  gsap.from(".titulo", { autoAlpha: 0, y: 40, duration: 0.8 });

  gsap.to(".fondo", {
    yPercent: -25,
    ease: "none",
    scrollTrigger: { trigger: ".seccion", scrub: 1, start: "top bottom", end: "bottom top" },
  });

  ScrollTrigger.create({
    trigger: ".seccion",
    start: "top 50%",
    onToggle: (self) => document.body.classList.toggle("oscuro", self.isActive),
  });
});

// Una sola llamada deshace las tres cosas
ctx.revert();
