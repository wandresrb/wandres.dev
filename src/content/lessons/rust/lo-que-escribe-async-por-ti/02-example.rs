enum Saludo {
    EsperandoNombre(Respuesta),
    EsperandoIdioma { nombre: &'static str, idioma: Respuesta },
    Terminado,
}
