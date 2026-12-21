// Cada par se visita una sola vez: j empieza en i, no en 0.
const paresDistintos = (xs: number[]) => {
  let n = 0
  for (let i = 0; i < xs.length; i++)
    for (let j = i + 1; j < xs.length; j++) if (xs[i] === xs[j]) n++
  return n
}
