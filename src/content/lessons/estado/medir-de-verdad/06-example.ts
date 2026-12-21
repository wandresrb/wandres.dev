// escenario reproducible y comparable
function escenario(): number {
  sembrar(50_000)                       // volumen realista, siempre el mismo
  const t = performance.now()
  for (let i = 0; i < 100; i++) interaccionTipica(i)
  return performance.now() - t
}
const muestras = Array.from({ length: 9 }, escenario).sort((a, b) => a - b)
const mediana = muestras[4]             // la mediana resiste los valores atipicos
