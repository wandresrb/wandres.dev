//! La regla de la moneda mayor frente a la respuesta exacta.

/// Cuántas monedas usa la regla de la moneda mayor para pagar `c`.
pub fn voraz(monedas: &[u32], c: u32) -> u32 {
    // Escribe aquí la regla. Las monedas llegan en cualquier orden.
    let _ = monedas;
    c
}

/// El menor número de monedas para pagar `c`.
pub fn optimo(monedas: &[u32], c: u32) -> u32 {
    // Escribe aquí la tabla mejor[0..=c].
    voraz(monedas, c)
}

/// La menor cantidad entre 1 y `limite` en la que difieren.
pub fn primer_fallo(monedas: &[u32], limite: u32) -> Option<u32> {
    // Compara las dos respuestas, de menor a mayor.
    let _ = (monedas, limite);
    None
}
