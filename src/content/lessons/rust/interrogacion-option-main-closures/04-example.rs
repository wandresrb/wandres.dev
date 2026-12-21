fn puerto(cfg: &Config) -> Result<u16, MiError> {
    let bruto = cfg.get("port").ok_or(MiError::FaltaPuerto)?;   // Option -> Result
    let n = bruto.parse()?;                                     // ya en el mundo Result
    Ok(n)
}
