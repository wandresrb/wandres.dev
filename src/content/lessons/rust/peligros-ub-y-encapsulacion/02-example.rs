fn colgante() -> *const i32 {
    let local = 7;
    &raw const local     // apunta a la pila que muere al retornar
}                         // dereferenciar el resultado luego = use-after-free

let mut n = 1_i32;
let p = &raw mut n;
unsafe {
    let a = &mut *p;
    let b = &mut *p;     // dos referencias mutables al mismo sitio: UB aqui mismo
    *a += 1;
    *b += 1;             // el compilador asume que a y b no se solapan
}
