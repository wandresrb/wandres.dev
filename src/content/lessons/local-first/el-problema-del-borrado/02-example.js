const A = { elementos: new Set(["x", "y"]) };
const B = { elementos: new Set(["x", "y"]) };

A.elementos.delete("x");                                    // decision local de A

const precede = (p, q) => [...p.elementos].every((e) => q.elementos.has(e));
precede({ elementos: new Set(["x", "y"]) }, A);             // false: A retrocedio

const fusion = { elementos: new Set([...A.elementos, ...B.elementos]) };
fusion.elementos.has("x");                                  // true: x ha vuelto
