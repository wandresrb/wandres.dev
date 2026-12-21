async fn calcular() -> u32 {
    println!("calculando..."); // este println NO se ejecuta al llamar
    40 + 2
}

fn main() {
    let fut = calcular(); // no imprime nada: solo fabrica el future
    // El cuerpo de calcular sigue congelado. Nada ha "empezado".
    let _ = fut; // si nunca lo sondeamos, ese println jamas correra
}
