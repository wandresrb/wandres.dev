struct Par { a: String, b: String }

let p = Par { a: String::from("x"), b: String::from("y") };
let sacado = p.a;         // move parcial: se lleva solo el campo `a`
println!("{}", p.b);      // OK: `b` sigue en su sitio
// let q = p;             // ERROR: no se puede mover `p` completo, le falta `a`
println!("{sacado}");
