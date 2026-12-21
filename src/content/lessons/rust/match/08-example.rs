enum Evento {
    Clic { x: i64, y: i64 },
    Tecla(char),
    Cerrar,
}

fn describir(e: Evento) -> String {
    match e {
        Evento::Clic { x, y } => format!("clic en {x},{y}"),
        Evento::Tecla(c) => format!("tecla {c}"),
        Evento::Cerrar => "cerrar".to_string(),
    }
}
