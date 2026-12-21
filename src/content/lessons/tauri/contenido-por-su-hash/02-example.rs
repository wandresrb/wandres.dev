pub fn guardar(dir: &Path, datos: &[u8]) -> Result<String, Error> {
    let hash = blake3::hash(datos).to_hex().to_string();
    let ruta = ruta_de(dir, &hash);

    // si ya existe, es el mismo contenido: no hay nada que hacer
    if !ruta.exists() {
        std::fs::create_dir_all(ruta.parent().unwrap())?;
        escribir_atomico(&ruta, datos)?;      // nivel 40.2
    }
    Ok(hash)
}

// dos niveles de subdirectorio por los primeros caracteres del hash
fn ruta_de(dir: &Path, hash: &str) -> PathBuf {
    dir.join(&hash[0..2]).join(&hash[2..4]).join(hash)
}
