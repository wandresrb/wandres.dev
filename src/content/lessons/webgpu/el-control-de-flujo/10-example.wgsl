{
  var i = 0u;
  loop {
    if !(i < n) { break; }
    if datos[i] < 0.0 { continue; }
    suma = suma + datos[i];
    continuing { i = i + 1u; }
  }
}
