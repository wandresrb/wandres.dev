// el "do-while" de Rust: loop con el corte al final del cuerpo
loop {
    let linea = leer_linea();
    procesar(&linea);
    if linea.is_empty() { break; } // el cuerpo ya corrió al menos una vez
}
