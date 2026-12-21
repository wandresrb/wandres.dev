import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

const split = SplitText.create(".titular", { type: "words, chars" });

gsap.from(split.chars, {
  yPercent: 120,
  autoAlpha: 0,
  duration: 0.7,
  ease: "power3.out",
  stagger: 0.02,
});
