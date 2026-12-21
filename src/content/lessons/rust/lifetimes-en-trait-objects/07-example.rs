// Relajado: el objeto puede contener referencias, atadas a la region 'a de la entrada.
fn en_caja_bien<'a>(s: &'a str) -> Box<dyn Dibuja + 'a> {
    Box::new(Etiqueta { texto: s })   // ahora el + 'a admite el prestamo de s
}
