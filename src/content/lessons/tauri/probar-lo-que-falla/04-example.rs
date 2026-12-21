struct AlmacenFalso {
    datos: Mutex<HashMap<String, String>>,
    fallo: Mutex<Option<ErrorAlmacen>>,   // lo que devolverá la próxima llamada
}

impl AlmacenFalso {
    fn provocar(&self, e: ErrorAlmacen) { *self.fallo.lock().unwrap() = Some(e); }
}
