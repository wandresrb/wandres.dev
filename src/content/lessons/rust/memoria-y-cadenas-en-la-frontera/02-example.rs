// Rust asigna y CEDE la propiedad a C.
#[unsafe(no_mangle)]
pub extern "C" fn crear_buffer(n: usize) -> *mut u8 {
    let bloque = vec![0u8; n].into_boxed_slice();
    Box::into_raw(bloque) as *mut u8   // se olvida el valor: no corre Drop aqui
}

// C DEVUELVE el puntero y Rust lo libera con SU asignador.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn liberar_buffer(p: *mut u8, n: usize) {
    if p.is_null() { return; }
    let bloque = core::ptr::slice_from_raw_parts_mut(p, n);
    drop(unsafe { Box::from_raw(bloque) });   // recupera y libera correctamente
}
