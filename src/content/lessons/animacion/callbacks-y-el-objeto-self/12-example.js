// En lugar de un gsap.to dentro de onUpdate
const setSkew = gsap.quickTo(".tarjeta", "skewY", { duration: 0.4, ease: "power3.out" });

ScrollTrigger.create({
  trigger: ".seccion",
  start: "top bottom",
  end: "bottom top",
  onUpdate: (self) => setSkew(gsap.utils.clamp(-12, 12, self.getVelocity() / -180)),
});
