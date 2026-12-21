fn es_cero(numero: i32) -> bool {
    numero == 0
}

fn main() {
    let primero = es_cero(8);
    let segundo = es_cero(0);
    println!("{primero} y {segundo}");
}
