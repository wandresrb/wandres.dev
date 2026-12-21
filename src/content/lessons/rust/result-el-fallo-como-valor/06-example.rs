fn leer_puerto(cfg: &str) -> Result<u16, ErrorConfig> {
    std::fs::read_to_string(cfg)
        .map_err(|_| ErrorConfig::NoEncontrada)?   // io::Error se reescribe a ErrorConfig
        .trim()
        .parse()
        .map_err(|_| ErrorConfig::LineaInvalida { numero: 0 })
}
