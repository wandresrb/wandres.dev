let a = 5;
let b = a;            // COPIA: se duplican los bits de a
println!("{a} y {b}"); // ambos válidos: i32 es Copy

let p = (1, 2.0, true);
let q = p;             // tuplas de tipos Copy también son Copy
println!("{p:?} y {q:?}");
