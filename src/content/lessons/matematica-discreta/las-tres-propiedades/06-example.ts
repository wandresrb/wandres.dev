type Rel = Set<string>
const par = (a: number, b: number) => `${a},${b}`

const reflexiva = (A: number[], R: Rel) => A.every((a) => R.has(par(a, a)))

const simetrica = (A: number[], R: Rel) =>
  A.every((a) => A.every((b) => !R.has(par(a, b)) || R.has(par(b, a))))

const transitiva = (A: number[], R: Rel) =>
  A.every((a) => A.every((b) => A.every((c) =>
    !(R.has(par(a, b)) && R.has(par(b, c))) || R.has(par(a, c)))))
