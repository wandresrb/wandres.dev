// Rejilla de 40px durante el arrastre, sin enumerar puntos
Draggable.create(".bloque", {
  bounds: ".lienzo",
  liveSnap: {
    points: (punto) => ({
      x: Math.round(punto.x / 40) * 40,
      y: Math.round(punto.y / 40) * 40,
    }),
    radius: 20,
  },
});
