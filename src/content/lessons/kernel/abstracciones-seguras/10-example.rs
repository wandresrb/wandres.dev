/// Escribe `val` en el registro MMIO situado en `offset`.
///
/// # Safety
///
/// El llamante debe garantizar que `offset` cae dentro de la region
/// mapeada y que ese registro admite escrituras de 32 bits.
unsafe fn escribir_reg(&self, offset: usize, val: u32) {
    // SAFETY: el contrato de la funcion traslada la precondicion al llamante.
    unsafe { bindings::writel(val, self.base.add(offset).cast()) };
}
