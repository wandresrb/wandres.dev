async function arrancarAlUnisono(elementos, keyframes, opciones) {
  const animaciones = elementos.map((el) => el.animate(keyframes, opciones));
  await Promise.all(animaciones.map((a) => a.ready));
  const ancla = animaciones[0].startTime;
  for (const a of animaciones) a.startTime = ancla;
  return animaciones;
}
