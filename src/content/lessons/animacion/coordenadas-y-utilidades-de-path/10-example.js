// Repartir doce puntos a lo largo de una curva
const raw = MotionPathPlugin.getRawPath("#ruta");

for (let i = 0; i < 12; i++) {
  const p = MotionPathPlugin.getPositionOnPath(raw, i / 11, true);
  const punto = document.createElement("div");
  punto.className = "punto";
  document.body.appendChild(punto);
  gsap.set(punto, { x: p.x, y: p.y, rotation: p.angle });
}
