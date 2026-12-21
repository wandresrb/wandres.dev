function csr(n: number, aristas: [number, number][]) {
  const indices = new Int32Array(n + 1)
  for (const [u] of aristas) indices[u + 1]++
  for (let v = 0; v < n; v++) indices[v + 1] += indices[v]
  const destinos = new Int32Array(aristas.length)
  const cursor = Int32Array.from(indices.subarray(0, n))
  for (const [u, v] of aristas) destinos[cursor[u]++] = v
  return { indices, destinos }
}
