let mut v = vec![1, 2, 3];
let p: *mut i32 = v.as_mut_ptr();
// Crear el puntero crudo es seguro; desreferenciarlo, no:
unsafe {
    // SAFETY: p viene de as_mut_ptr, apunta al primer i32, vivo y alineado
    *p = 10;
}
