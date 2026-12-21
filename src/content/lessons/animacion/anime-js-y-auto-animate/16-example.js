// Personalización más allá de duration y easing: una función que devuelve
// el KeyframeEffect para cada tipo de cambio.
autoAnimate(contenedor, (elemento, accion, coordenadas) => {
  let keyframes;
  if (accion === "add") {
    keyframes = [
      { transform: "scale(0.96)", opacity: 0 },
      { transform: "scale(1)", opacity: 1 },
    ];
  }
  if (accion === "remove") {
    keyframes = [
      { transform: "scale(1)", opacity: 1 },
      { transform: "scale(0.98)", opacity: 0 },
    ];
  }
  if (accion === "remain") {
    const dx = coordenadas.oldCoords.left - coordenadas.newCoords.left;
    const dy = coordenadas.oldCoords.top - coordenadas.newCoords.top;
    keyframes = [
      { transform: `translate(${dx}px, ${dy}px)` },
      { transform: "translate(0, 0)" },
    ];
  }
  return new KeyframeEffect(elemento, keyframes, { duration: 240, easing: "ease-out" });
});
