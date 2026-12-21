struct Metros(f64);
struct Segundos(f64);

fn velocidad(distancia: Metros, tiempo: Segundos) -> f64 {
    distancia.0 / tiempo.0
}

fn main() {
    let v = velocidad(Metros(100.0), Segundos(9.58));
    println!("{v:.2} m/s");
    // velocidad(Segundos(9.58), Metros(100.0)); // ERROR: los tipos no encajan
}
