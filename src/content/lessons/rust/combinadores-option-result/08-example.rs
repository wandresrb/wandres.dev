let a = Some(8).and_then(mitad).and_then(mitad);   // 8→4→2 = Some(2)
let b = Some(6).and_then(mitad).and_then(mitad);   // 6→3→None (3 es impar)
