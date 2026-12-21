function crearIngenuo() { return { vivos: new Set(), muertos: new Set() }; }
function anadirIngenuo(s, e) { s.vivos.add(e); }
function quitarIngenuo(s, e) { s.muertos.add(e); }
function contieneIngenuo(s, e) { return s.vivos.has(e) && !s.muertos.has(e); }
function mezclarIngenuo(a, b) {
  return {
    vivos: new Set([...a.vivos, ...b.vivos]),
    muertos: new Set([...a.muertos, ...b.muertos]),
  };
}

const A = crearIngenuo();
const B = crearIngenuo();

anadirIngenuo(A, "leche");   // A anade
quitarIngenuo(A, "leche");   // A se arrepiente y quita
anadirIngenuo(B, "leche");   // B, sin haber visto nada, anade lo mismo

const fin = mezclarIngenuo(A, B);
console.log("A contiene leche:", contieneIngenuo(A, "leche"));
console.log("B contiene leche:", contieneIngenuo(B, "leche"));
console.log("tras mezclar   :", contieneIngenuo(fin, "leche"));
console.log("muertos        :", [...fin.muertos]);
