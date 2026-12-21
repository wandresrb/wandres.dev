if let Some(n) = nombre {
    println!("hay nombre: {n}");
}

fn inicial(nombre: Option<&str>) -> char {
    let Some(n) = nombre else {
        return '?';              // sin nombre: salimos ya
    };
    n.chars().next().unwrap_or('?')
}
