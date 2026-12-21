gsap.registerPlugin(ScrollTrigger);

ScrollTrigger.create({
  trigger: ".panel",
  start: "top top",
  end: "+=800",
  pin: true,
  markers: true,
});
