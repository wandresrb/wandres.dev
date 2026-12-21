function transferir(saldos: number[], de: number, a: number, x: number): void {
  const antes = saldos.reduce((s, c) => s + c, 0)
  saldos[de] -= x
  saldos[a] += x
  console.assert(saldos.reduce((s, c) => s + c, 0) === antes, 'el dinero no se crea')
}
