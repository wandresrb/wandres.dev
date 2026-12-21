// v?  sobre un Result que falla equivale, grosso modo, a:
match v {
    Ok(x) => x,
    Err(e) => return Err(From::from(e)), // From adapta el error al tipo de la funcion
}
