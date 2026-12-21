animate(".tarjeta", {
  y: { to: [40, 0], duration: 520, ease: "outCubic" },
  opacity: { to: [0, 1], duration: 260, ease: "linear" },
  delay: stagger(70),
});
