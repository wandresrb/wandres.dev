ScrollTrigger.create({
  trigger: ".seccion",
  start: "top bottom",
  end: "bottom top",
  onUpdate: (self) => {
    // Inclinar un elemento segun lo rapido que se este haciendo scroll
    const skew = gsap.utils.clamp(-12, 12, self.getVelocity() / -180);
    gsap.to(".tarjeta", { skewY: skew, duration: 0.4, ease: "power3.out" });
  },
});
