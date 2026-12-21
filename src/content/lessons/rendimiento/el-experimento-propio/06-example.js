function tamanoDeMuestra(tasaBase, mejoraRelativa) {
  const delta = tasaBase * mejoraRelativa;
  const n = (16 * tasaBase * (1 - tasaBase)) / (delta * delta);
  return Math.ceil(n);
}

// Conversion del 2 %, quiero detectar una mejora relativa del 2 %.
tamanoDeMuestra(0.02, 0.02);   // 1.960.000 por grupo

// La misma, pero detectando un 10 % relativo.
tamanoDeMuestra(0.02, 0.10);   // 78.400 por grupo

// Una metrica con base alta: anadir al carrito, 12 %.
tamanoDeMuestra(0.12, 0.10);   // 9.778 por grupo

// Tasa de rebote del 45 %, mejora relativa del 5 %.
tamanoDeMuestra(0.45, 0.05);   // 3.912 por grupo
