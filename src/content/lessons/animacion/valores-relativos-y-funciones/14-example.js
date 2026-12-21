gsap.to('.rayo', {
  rotation: (i, el, todos) => (360 / todos.length) * i,
  duration: 0.9,
});
