// La salida SOLO proviene de `texto`; `patron` es independiente.
fn antes_de<'a, 'b>(texto: &'a str, patron: &'b str) -> &'a str {
    match texto.find(patron) {
        Some(i) => &texto[..i],   // la salida es una porción de `texto`: vive 'a
        None => texto,
    }
} // `patron` puede morir en cuanto vuelve la función: no ata la salida
