const espera = (intentos: number, azar: number) => {
  const base = Math.min(30_000, 2 ** intentos * 500)
  return Math.round(base / 2 + azar * (base / 2))
}
// espera(4, 0) === 4000 y espera(4, 1) === 8000: la ventana es verificable
