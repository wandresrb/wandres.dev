// Dos prefijos son distinguibles si algun sufijo los separa respecto de L.
const distinguibles = (L: (w: string) => boolean, u: string, v: string, sufijos: string[]) =>
  sufijos.some((s) => L(u + s) !== L(v + s))

// L = a^n b^n. Los prefijos "a", "aa", "aaa"... son distinguibles dos a dos:
// el sufijo b^i completa uno hasta L y al otro no. Infinitas clases, no regular.
const balanceado = (w: string) => /^(a*)(b*)$/.test(w) &&
  w.replace(/b/g, "").length === w.replace(/a/g, "").length

distinguibles(balanceado, "a", "aa", ["b", "bb", "bbb"])   // true
