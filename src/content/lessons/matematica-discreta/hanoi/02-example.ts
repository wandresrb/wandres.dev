let movimientos = 0

function hanoi(n: number, origen: string, destino: string, auxiliar: string) {
  if (n === 0) return
  hanoi(n - 1, origen, auxiliar, destino)
  movimientos++
  hanoi(n - 1, auxiliar, destino, origen)
}
