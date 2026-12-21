fn describe(m: &Message) -> String {
    match m {
        Message::Quit => "cerrar".to_string(),
        Message::Move { x, y } => format!("mover a ({x}, {y})"),
        Message::Write(texto) => format!("escribir: {texto}"),
        Message::ChangeColor(r, g, b) => format!("color #{r:02x}{g:02x}{b:02x}"),
    }
}
