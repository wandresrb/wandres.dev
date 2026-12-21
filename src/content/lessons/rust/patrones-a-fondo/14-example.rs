match evento {
    // desestructura, liga con @, comprueba rango y filtra con guarda, todo junto
    Evento::Click { x: x @ 0..=1920, y } if *y > 0 => {
        println!("click válido en x={x}, y={y}");
    }
    Evento::Click { .. } => println!("click fuera de pantalla"),
    Evento::Tecla(c @ ('a'..='z' | 'A'..='Z')) => println!("letra {c}"),
    _ => println!("otro evento"),
}
