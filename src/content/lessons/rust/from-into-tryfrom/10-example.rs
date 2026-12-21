// v?  cuando v es Result y falla, equivale (grosso modo) a:
match v {
    Ok(x) => x,
    Err(e) => return Err(From::from(e)),   // From convierte F en E
}
