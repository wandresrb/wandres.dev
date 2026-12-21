/// Este uso viola el borrow checker y no debe compilar:
///
/// ```compile_fail
/// let mut v = vec![1, 2, 3];
/// let primero = &v[0];
/// v.push(4);          // prestamo mutable con uno inmutable vivo
/// println!("{primero}");
/// ```
pub fn ejemplo_negativo() {}
