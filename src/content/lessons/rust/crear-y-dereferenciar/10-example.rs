use std::mem::MaybeUninit;

let mut hueco = MaybeUninit::<i32>::uninit();
let p = hueco.as_mut_ptr();          // *mut i32 a memoria sin inicializar
unsafe {
    p.write(7);                       // inicializa sin leer basura previa
    let listo = hueco.assume_init();  // ahora si es un i32 valido
    assert_eq!(listo, 7);
}
