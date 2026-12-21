const tl = gsap.timeline();

tl.to(".menu", { autoAlpha: 0, duration: 0.25 })
  .to(window, { duration: 0.9, scrollTo: { y: "#contacto", offsetY: 72 }, ease: "power2.inOut" })
  .from("#contacto .campo", { autoAlpha: 0, y: 20, stagger: 0.08, duration: 0.4 }, "-=0.2");
