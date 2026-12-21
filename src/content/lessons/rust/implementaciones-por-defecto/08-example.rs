trait Coleccion {
    fn longitud(&self) -> usize;          // único método requerido

    fn esta_vacia(&self) -> bool {        // derivado
        self.longitud() == 0
    }
    fn describir(&self) -> String {        // derivado
        if self.esta_vacia() {
            String::from("vacia")
        } else {
            format!("{} elementos", self.longitud())
        }
    }
}
