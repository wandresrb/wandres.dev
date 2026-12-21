fn main() {
    let ok = i32::try_from(1000_i64);      // Ok(1000)
    let mal = i32::try_from(10_000_000_000_i64); // Err: no cabe en i32
    assert!(ok.is_ok());
    assert!(mal.is_err());

    // Tu propio tipo con validacion:
    struct Porcentaje(u8);
    impl TryFrom<u8> for Porcentaje {
        type Error = &'static str;
        fn try_from(n: u8) -> Result<Self, Self::Error> {
            if n <= 100 { Ok(Porcentaje(n)) } else { Err("fuera de rango 0..=100") }
        }
    }
    assert!(Porcentaje::try_from(50).is_ok());
    assert!(Porcentaje::try_from(200).is_err());
}
