enum Evento {
    Click { x: i32, y: i32 },
    Drag { x: i32, y: i32 },
    Tecla(char),
}

fn coordenada(e: &Evento) -> Option<(i32, i32)> {
    match e {
        // ambos subpatrones ligan x e y: valido
        Evento::Click { x, y } | Evento::Drag { x, y } => Some((*x, *y)),
        Evento::Tecla(_) => None,
    }
}
