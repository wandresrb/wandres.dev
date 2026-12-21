use std::io::BufRead;

let mut linea = String::new();
while lector.read_line(&mut linea)? != 0 {
    procesar(&linea);
    linea.clear();             // reutiliza la asignacion en cada vuelta
}
