import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const mm = gsap.matchMedia();

mm.add("(min-width: 900px)", () => {
  // Solo existe en escritorio
  ScrollTrigger.create({
    trigger: ".escena",
    start: "top top",
    end: "+=2000",
    pin: true,
    scrub: 1,
  });

  gsap.to(".fondo", {
    yPercent: -30,
    ease: "none",
    scrollTrigger: { trigger: ".escena", scrub: 1, start: "top bottom", end: "bottom top" },
  });
});
