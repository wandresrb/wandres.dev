const lex = (x: number[], y: number[]) => {
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]
  return 0
}
// Fijar x[0] deja un bloque contiguo; acotar x[1] por rango, tambien.
// Filtrar por x[2] dentro de ese bloque ya no recorta el bloque.
