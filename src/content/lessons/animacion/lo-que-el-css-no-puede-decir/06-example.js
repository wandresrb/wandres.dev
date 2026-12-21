function muelle(desde, hasta, pasos = 60, rigidez = 8, amortiguacion = 0.4) {
  const salida = [];
  for (let i = 0; i < pasos; i++) {
    const t = i / (pasos - 1);
    const decaimiento = Math.exp(-amortiguacion * rigidez * t);
    const oscilacion = Math.cos(rigidez * Math.sqrt(1 - amortiguacion ** 2) * t);
    const p = 1 - decaimiento * oscilacion;
    salida.push(desde + (hasta - desde) * p);
  }
  return salida;
}

el.animate(
  { transform: muelle(0, 240).map((x) => `translateX(${x.toFixed(2)}px)`) },
  { duration: 900, easing: 'linear' }
);
