gsap.fromTo('#imagen',
  { scale: 0.5 },
  { duration: 1, scale: 3, ease: 'expoScale(0.5, 3, power2.inOut)' }
);
