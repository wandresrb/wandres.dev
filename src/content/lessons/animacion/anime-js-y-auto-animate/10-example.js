import { createScope, animate } from "animejs";

const alcance = createScope({ root: contenedor }).add(() => {
  animate(".item", { opacity: [0, 1], delay: stagger(50) });
});

// Al desmontar el componente:
alcance.revert();
