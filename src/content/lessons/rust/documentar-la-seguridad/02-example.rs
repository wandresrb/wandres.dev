/// Devuelve una referencia al elemento en `indice` sin comprobar los limites.
///
/// # Safety
///
/// El llamador debe garantizar que `indice < self.len`. En caso contrario el
/// acceso cae fuera de rango y el comportamiento es indefinido.
pub unsafe fn en_bruto(&self, indice: usize) -> &T {
    // SAFETY: el contrato de esta funcion exige indice < len, luego el puntero
    // calculado apunta a un elemento inicializado y dentro de la asignacion
    unsafe { &*self.ptr.as_ptr().add(indice) }
}
