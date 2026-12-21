let primeros_cinco: Vec<u64> = (0..)          // rango infinito: 0, 1, 2, ...
    .map(|n| n * n)                           // cuadrados, perezoso
    .take(5)                                  // corta en cinco, perezoso
    .collect();                               // [0, 1, 4, 9, 16]
