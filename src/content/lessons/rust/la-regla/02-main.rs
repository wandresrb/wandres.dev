fn repetir_en(destino: &mut String, origen: &String) {
    destino.push_str(origen);
}

fn main() {
    let mut eco = String::from("hola");
    repetir_en(&mut eco, &eco);
    println!("{eco}");
}
