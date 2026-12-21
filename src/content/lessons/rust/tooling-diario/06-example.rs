// Lo que escribe quien viene de otro lenguaje:
let mut cuadrados = Vec::new();
for x in &numeros {
    cuadrados.push(x * x);
}

// Lo que clippy te sugiere: expresa la intención, no el bucle.
let cuadrados: Vec<_> = numeros.iter().map(|x| x * x).collect();
