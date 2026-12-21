trait Reproducible {
    fn duracion_segundos(&self) -> u32;
    fn reproducir(&self, volumen: u8);
    fn titulo(&self) -> String;
}
