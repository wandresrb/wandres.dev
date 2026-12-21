const desde = { grid: 'auto', from: 'center' };

gsap.from('.celda', {
  scale: gsap.utils.distribute({ base: 0.4, amount: 0.6, ...desde }),
  rotation: gsap.utils.distribute({ base: -20, amount: 40, ...desde }),
  autoAlpha: 0,
  duration: 0.7,
  ease: 'power2.out',
  stagger: { amount: 0.8, ...desde },
});
