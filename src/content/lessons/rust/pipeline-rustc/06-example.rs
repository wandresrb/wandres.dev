fn main() {
    let n = 5;             // ?0: variable de inferencia
    let v = Vec::new();    // ?1: Vec<?2>, el elemento aun es desconocido
    procesar(&v, n);       // los usos imponen restricciones sobre ?0, ?1 y ?2
    // sin mas pistas, un entero pendiente por defecto es i32
}
