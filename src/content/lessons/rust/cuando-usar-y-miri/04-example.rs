pub struct ParImpar<'a> {
    pares: &'a mut [i32],
    impares: &'a mut [i32],
}

pub fn separar(v: &mut [i32]) -> (&mut [i32], &mut [i32]) {
    let mid = v.len() / 2;
    // API publica SEGURA: quien la llama nunca escribe unsafe.
    v.split_at_mut(mid)   // el unsafe vive encapsulado dentro de split_at_mut
}
