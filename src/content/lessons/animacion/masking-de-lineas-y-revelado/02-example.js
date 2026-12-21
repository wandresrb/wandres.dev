import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

SplitText.create(".titular", {
  type: "lines",
  mask: "lines",
  autoSplit: true,
  onSplit: (self) =>
    gsap.from(self.lines, {
      yPercent: 100,
      duration: 0.9,
      stagger: 0.12,
      ease: "power4.out",
    }),
});
