// Situación A: muchos lectores compartidos, permitido.
let v = vec![1, 2, 3];
let a = &v;
let b = &v;
let c = &v;
println!("{} {} {}", a.len(), b.len(), c.len()); // tres lectores conviven

// Situación B: un único escritor exclusivo, permitido.
let mut w = vec![1, 2, 3];
let m = &mut w;
m.push(4);   // el único acceso a `w` mientras `m` viva
