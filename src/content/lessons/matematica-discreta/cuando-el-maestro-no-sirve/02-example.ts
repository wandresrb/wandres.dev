const profundidad = (n: number, fraccion: number) =>
  Math.ceil(Math.log(n) / Math.log(1 / fraccion))

profundidad(1_000_000, 0.1)  // 6    la rama que se agota antes
profundidad(1_000_000, 0.9)  // 132  la rama mas larga
