import { gsap } from "gsap";
import { Observer } from "gsap/Observer";

gsap.registerPlugin(Observer);

Observer.create({
  target: window,
  type: "wheel,touch,pointer",
  onUp: () => console.log("gesto hacia arriba"),
  onDown: () => console.log("gesto hacia abajo"),
  tolerance: 10,
  preventDefault: true,
});
