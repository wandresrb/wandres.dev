function caminos(ancho: number, alto: number, bloqueada: (x: number, y: number) => boolean) {
  const f = new Array(ancho + 1).fill(0)
  f[0] = 1
  for (let y = 0; y <= alto; y++)
    for (let x = 0; x <= ancho; x++)
      f[x] = bloqueada(x, y) ? 0 : x === 0 ? f[x] : f[x] + f[x - 1]
  return f[ancho]
}

caminos(3, 3)                               // 20
caminos(3, 3, (x, y) => x === 1 && y === 1) // 8
