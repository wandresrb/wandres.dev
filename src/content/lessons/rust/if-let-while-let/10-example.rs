let Ok(puerto) = "8080".parse::<u16>() else {
    eprintln!("puerto inválido");
    return;
};
// a partir de aquí `puerto` es un u16 válido, sin envolver
