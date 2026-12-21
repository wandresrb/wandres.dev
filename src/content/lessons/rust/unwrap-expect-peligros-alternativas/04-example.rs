// Mal: describe el sintoma, redundante con el propio panico.
let clave = std::env::var("API_KEY").expect("fallo al leer API_KEY");

// Bien: describe la invariante que garantiza el exito.
let clave = std::env::var("API_KEY")
    .expect("API_KEY debe estar definida: la exporta el script de arranque");
