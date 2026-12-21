let mut v = vec![1, 2, 3];
let primero = &v[0];   // préstamo compartido de un elemento
// v.push(4);          // ERROR E0502: `push` necesita `&mut`, pero `primero` sigue vivo
println!("{primero}");
