const porClave = <V>(join: Join<V>): Join<Map<string, V>> => (a, b) => {
  const r = new Map(a)
  for (const [k, v] of b) r.set(k, r.has(k) ? join(r.get(k)!, v) : v)
  return r
}
