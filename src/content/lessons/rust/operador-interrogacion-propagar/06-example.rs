match expr {
    Ok(v) => v,
    Err(e) => return Err(From::from(e)),   // ojo: From::from, no e a secas
}
