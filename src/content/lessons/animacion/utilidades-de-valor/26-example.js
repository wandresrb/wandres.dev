gsap.to('.tira', {
  x: '-=1200',
  duration: 12,
  ease: 'none',
  repeat: -1,
  modifiers: {
    x: gsap.utils.unitize(gsap.utils.wrap(-1200, 0)),
  },
});
