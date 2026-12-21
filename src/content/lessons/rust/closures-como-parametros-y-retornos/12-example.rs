fn operacion(nombre: &str) -> Box<dyn Fn(i32) -> i32> {
    match nombre {
        "inc"   => Box::new(|x| x + 1),
        "doble" => Box::new(|x| x * 2),
        _       => Box::new(|x| x),
    }
}
