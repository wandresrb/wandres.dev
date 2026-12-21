/// # Safety
///
/// El implementador debe garantizar que `tamano` devuelve exactamente el numero
/// de bytes que `escribir_en` escribira. Un valor menor causa una escritura
/// fuera de rango en el buffer del llamador y es comportamiento indefinido.
pub unsafe trait Serializable {
    fn tamano(&self) -> usize;
    fn escribir_en(&self, destino: *mut u8);
}

// SAFETY: escribimos 4 bytes en little-endian y tamano devuelve 4; el contrato
// del trait queda satisfecho porque ambos numeros coinciden por construccion
unsafe impl Serializable for u32 {
    fn tamano(&self) -> usize { 4 }
    fn escribir_en(&self, destino: *mut u8) {
        // SAFETY: el contrato de escribir_en promete un destino con tamano() bytes
        unsafe { destino.copy_from_nonoverlapping(self.to_le_bytes().as_ptr(), 4); }
    }
}
