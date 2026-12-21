const mueve = (claves: number[], antes: number, ahora: number) =>
  claves.filter(h => h % antes !== h % ahora).length

const claves = [...Array(9000).keys()]
mueve(claves, 8, 9) / claves.length   // 0.888…
