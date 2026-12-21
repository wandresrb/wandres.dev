trait Documento {
    fn titulo(&self) -> &str;             // lee: préstamo compartido
    fn renombrar(&mut self, nuevo: String); // muta: préstamo exclusivo
    fn consumir(self) -> String;          // destruye: toma posesión
}
