#[test]
fn parsea_configuracion() -> Result<(), std::num::ParseIntError> {
    let puerto: u16 = "8080".parse()?;
    assert_eq!(puerto, 8080);
    Ok(())
}
