Draggable.create(".lista", {
  type: "y",
  bounds: ".ventana",
  inertia: true,
  throwResistance: 2500,
  overshootTolerance: 0.8,
  minDuration: 0.2,
  maxDuration: 1.2,
});
