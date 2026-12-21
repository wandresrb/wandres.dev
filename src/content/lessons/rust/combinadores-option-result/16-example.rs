fn config_puerto(entrada: Option<&str>) -> u16 {
    entrada
        .and_then(|s| s.trim().parse::<u16>().ok())  // texto → Option<u16>
        .filter(|&p| p >= 1024)                      // descarta puertos reservados
        .unwrap_or(8080)                             // defecto si algo falló
}

config_puerto(Some("3000"));   // 3000
config_puerto(Some("80"));     // 8080 (lo filtró: < 1024)
config_puerto(None);           // 8080
config_puerto(Some("xyz"));    // 8080 (parse falló → None)
