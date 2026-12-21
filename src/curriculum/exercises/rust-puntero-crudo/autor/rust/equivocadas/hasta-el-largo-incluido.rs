// concepto: rust-unsafe-e-invariantes
pub fn dos_mut<T>(v: &mut [T], i: usize, j: usize) -> (&mut T, &mut T) {
    assert!(i != j, "dos_mut necesita dos posiciones distintas");
    assert!(i <= v.len() && j <= v.len(), "posición fuera del slice");
    let p = v.as_mut_ptr();
    unsafe { (&mut *p.add(i), &mut *p.add(j)) }
}
