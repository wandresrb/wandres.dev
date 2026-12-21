let mut v = vec![1, 2, 3];
let a = &mut v;
// let b = &mut v;   // ERROR E0499: no puede haber dos `&mut` al mismo valor
a.push(4);           // mientras `a` viva, es el único acceso a `v`
println!("{v:?}");   // [1, 2, 3, 4]
