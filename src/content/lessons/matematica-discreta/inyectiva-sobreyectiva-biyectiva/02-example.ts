const inyectiva = <A, B>(xs: A[], f: (a: A) => B) =>
  new Set(xs.map(f)).size === xs.length

const sobreyectiva = <A, B>(xs: A[], bs: B[], f: (a: A) => B) => {
  const im = new Set(xs.map(f))
  return bs.every((b) => im.has(b))
}
