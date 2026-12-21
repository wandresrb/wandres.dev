// let mal: [i32] = ...;        // ERROR E0277: [i32] no tiene tamaño conocido en compilación
let bien: &[i32] = &[1, 2, 3];  // OK: la referencia gorda añade la longitud que faltaba
