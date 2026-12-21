type Joins<T> = { [K in keyof T]: Join<T[K]> }

const porCampo = <T extends object>(js: Joins<T>): Join<T> => (a, b) => {
  const r = { ...a }
  for (const k in js) r[k] = js[k](a[k], b[k])
  return r
}
