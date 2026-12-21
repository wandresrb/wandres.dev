let mut v = vec![1, 2, 3];
let x = v[1];                   // indexar: comprobado en ejecucion, sin unsafe
v.push(4);                      // realojar: Vec mantiene sus invariantes por ti
let suma: i32 = v.iter().sum(); // iterar y sumar: sin unsafe
let w = v.clone();              // clonar: sin unsafe
