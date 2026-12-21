#[cfg(feature = "std")]
pub fn cargar(ruta: &str) -> String {
    std::fs::read_to_string(ruta).unwrap()   // requiere std
}

#[cfg(not(feature = "std"))]
pub fn cargar(_ruta: &str) -> &'static str {
    "modo sin std"                            // variante para no_std
}
