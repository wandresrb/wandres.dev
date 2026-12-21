gsap.to('.item', {
  y: (index, target, targets) => index * 40,
  opacity: (index, target, targets) => 1 - index / targets.length,
  duration: 0.8,
});
