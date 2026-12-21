import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const st = ScrollTrigger.create({
  trigger: ".seccion",
  start: "top center",
  end: "bottom center",
});

// Los dos numeros que de verdad usa, en pixeles de scroll:
console.log(st.start, st.end);
