#[link(name = "m")]   // libm, la biblioteca matematica del sistema
unsafe extern "C" {
    safe fn cbrt(x: f64) -> f64;   // raiz cubica
}
