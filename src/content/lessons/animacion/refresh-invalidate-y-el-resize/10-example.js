const mm = gsap.matchMedia();

mm.add("(min-width: 900px)", () => {
  // Solo se crea en escritorio. Al dejar de cumplirse la condicion,
  // esta instancia se revierte y se destruye sola.
  ScrollTrigger.create({
    trigger: ".escena",
    pin: true,
    scrub: 1,
    end: "+=2000",
  });
});
