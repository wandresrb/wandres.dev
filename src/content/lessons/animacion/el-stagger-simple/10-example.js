const tl = gsap.timeline();

tl.from('.titulo', { y: 30, autoAlpha: 0, duration: 0.5 })
  .from('.item', { y: 20, autoAlpha: 0, duration: 0.4, stagger: 0.08 }, '-=0.2')
  .from('.pie', { autoAlpha: 0, duration: 0.4 }, '>-0.15');
