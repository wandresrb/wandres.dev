const perfil = (claves: number[], k: number) => {
  const c = new Array(k).fill(0)
  for (const h of claves) c[h % k]++
  return c
}

perfil([0, 3, 6, 9, 12, 15], 3)   // [6, 0, 0]
