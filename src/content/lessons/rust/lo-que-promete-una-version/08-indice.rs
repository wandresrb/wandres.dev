impl Indice {
    #[cfg(feature = "resumen")]
    pub fn resumen(&self) -> String {
        let palabras: usize = self.lineas.iter().map(|l| l.len()).sum();
        format!("{} líneas, {} palabras", self.lineas.len(), palabras)
    }
}
