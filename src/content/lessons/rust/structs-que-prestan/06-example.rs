impl<'a> Registro<'a> {
    fn es_error(&self) -> bool {
        self.nivel == "ERROR"
    }
}
