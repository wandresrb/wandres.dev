let it = (1..=1_000_000).map(|x| x * x).filter(|x| x % 2 == 0);
// Hasta aqui NO se ha calculado ni un cuadrado: it es solo la receta.
let primero = it.take(3).collect::<Vec<_>>(); // ahora si, y solo 3 elementos
