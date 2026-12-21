trait Saludo {
    fn nombre(&self) -> String;          // requerido: sin cuerpo

    fn saludar(&self) -> String {         // provisto: con cuerpo por defecto
        format!("Hola, {}", self.nombre())
    }
}
