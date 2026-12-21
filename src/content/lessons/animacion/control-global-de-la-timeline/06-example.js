const menu = gsap.timeline({ paused: true });
menu.to('.panel', { xPercent: 0, duration: 0.5, ease: 'power3.out' })
    .from('.panel li', { x: 20, autoAlpha: 0, duration: 0.3, stagger: 0.05 }, '-=0.25');

boton.addEventListener('click', () => {
  menu.reversed() ? menu.play() : menu.reverse();
});
