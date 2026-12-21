fn dividir(a: f64, b: f64) -> Result<f64, String> {
    if b == 0.0 {
        return Err("división por cero".to_string());
    }
    Ok(a / b)
}

match dividir(10.0, 2.0) {
    Ok(r) => println!("resultado: {r}"),
    Err(e) => println!("error: {e}"),
}
