var i = 0u;
loop {
  if datos[i] < 0.0 { continue; }    // salta al continuing, no al principio
  suma = suma + datos[i];

  continuing {
    i = i + 1u;                      // se ejecuta siempre
    break if i >= n;                 // condicion de salida al final: un do-while
  }
}
