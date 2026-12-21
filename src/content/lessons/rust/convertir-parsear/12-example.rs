fn edad_valida(texto: &str) -> Result<u8, String> {
    texto.parse::<u8>()
        .map_err(|e| format!("no es una edad: {e}"))          // traduce el error concreto
        .and_then(|n| if n < 150 { Ok(n) } else { Err("fuera de rango".into()) })
}
