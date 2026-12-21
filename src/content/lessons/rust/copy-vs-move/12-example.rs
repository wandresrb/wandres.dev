let s = String::from("hola");
let t = s.clone();   // Clone: explícito, puede ser caro (copia el buffer)

let n = 5;
let m = n;           // Copy: implícito, siempre trivial
