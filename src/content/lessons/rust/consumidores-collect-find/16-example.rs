let producto = (1..=5).reduce(|a, b| a * b);   // Some(120)
let nada = (1..1).reduce(|a, b| a * b);        // None: no habia con que empezar
