import { animate } from "motion/mini";
import { stagger } from "motion";

animate(".item", { opacity: [0, 1], transform: ["translateY(12px)", "none"] }, {
  duration: 0.3,
  delay: stagger(0.05),
});
