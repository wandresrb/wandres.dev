let x = 42_i32;
let r: &i32 = &x;               // referencia: el compilador vela por ella
let p: *const i32 = &x;         // puntero crudo: coercion desde la referencia

let nulo: *const i32 = std::ptr::null();   // crear un nulo: seguro
let colgante = 0x1234 as *const i32;        // una direccion inventada: seguro

let valor = unsafe { *p };      // dereferenciar: aqui firmas tu el contrato
