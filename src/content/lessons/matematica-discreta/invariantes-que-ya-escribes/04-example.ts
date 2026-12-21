class Carrito {
  #lineas: { sku: string; precio: number; uds: number }[] = []
  #total = 0

  anadir(sku: string, precio: number, uds: number): void {
    this.#lineas.push({ sku, precio, uds })
    this.#total += precio * uds
  }

  get total(): number { return this.#total }
  get lineas(): readonly { sku: string; precio: number; uds: number }[] {
    return [...this.#lineas]
  }
}
