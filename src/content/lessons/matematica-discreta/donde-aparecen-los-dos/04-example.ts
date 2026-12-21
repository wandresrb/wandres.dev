const esDeBruijn = (s: string, k: number, n: number) => {
  const vistas = new Set<string>()
  for (let i = 0; i < s.length; i++) vistas.add((s + s).slice(i, i + n))
  return s.length === k ** n && vistas.size === k ** n
}

esDeBruijn('00010111', 2, 3)   // true
