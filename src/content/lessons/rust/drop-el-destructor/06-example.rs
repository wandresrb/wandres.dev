struct Recurso { nombre: String }   // el campo String tiene su propio destructor

impl Drop for Recurso {
    fn drop(&mut self) {
        println!("cierro {}", self.nombre);   // 1) tu limpieza, con &mut self
    }
    // 2) al salir, el drop glue libera el campo `nombre` (su String)
}
