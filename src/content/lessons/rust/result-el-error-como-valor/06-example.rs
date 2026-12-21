fn guardar(datos: &str) -> Result<(), std::io::Error> {
    std::fs::write("salida.txt", datos)
}

fn main() {
    guardar("hola");   // aviso: unused `Result` that must be used
}
