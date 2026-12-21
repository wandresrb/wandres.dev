let datos = [0_u8; 4];
let base: *const u8 = datos.as_ptr();

let lejano = base.wrapping_add(usize::MAX);  // calcular esto: legal, no es UB
// let _ = *lejano;                           // dereferenciarlo: eso si seria UB

// util para recorrer hacia atras sin UB al pasarse del inicio
let mut p = base.wrapping_add(4);
while p != base {
    p = p.wrapping_sub(1);
    unsafe { let _ = *p; }   // aqui p si esta siempre dentro
}
