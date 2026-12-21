let x = 42;
let p: *const i32 = &x;          // crear el puntero: seguro
let q = p.wrapping_add(1);       // aritmetica: seguro
let valor = unsafe { *p };       // desreferenciar: superpoder
