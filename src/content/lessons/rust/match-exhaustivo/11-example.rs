// if let: actua solo si encaja, con else opcional
if let Message::Write(texto) = &msg {
    println!("hay texto: {texto}");
}

// let-else: extrae o abandona (return, break, panic) en el camino de error
fn primer_char(m: &Message) -> char {
    let Message::Write(texto) = m else {
        return '?';   // no era Write: salimos ya
    };
    texto.chars().next().unwrap_or('?')  // aqui texto ya esta ligado
}
