function serializar(s) {
  const altas = {};
  for (const [e, etiquetas] of [...s.altas].sort()) altas[e] = [...etiquetas].sort();
  return JSON.stringify({ altas, bajas: [...s.bajas].sort() });
}
const s = new ORSet("A");
console.log("add cafe ->", s.add("cafe"));
console.log("add te    ->", s.add("te"));
console.log("values    :", s.values());
console.log("remove cafe mata:", s.remove("cafe"));
console.log("has cafe  :", s.has("cafe"));
console.log("add cafe ->", s.add("cafe"));
console.log("has cafe  :", s.has("cafe"), "vivas:", s.vivas("cafe"));
console.log("estado    :", serializar(s));
