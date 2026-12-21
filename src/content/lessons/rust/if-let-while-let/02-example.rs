let config: Option<i32> = Some(7);

// con match: un brazo útil y uno de relleno
match config {
    Some(valor) => println!("configurado a {valor}"),
    None => {}
}

// con if let: idéntico, sin el brazo vacío
if let Some(valor) = config {
    println!("configurado a {valor}");
}
