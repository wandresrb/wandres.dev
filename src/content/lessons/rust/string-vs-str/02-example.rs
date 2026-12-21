fn main() {
    let duena: String = String::from("hola"); // dueña: ptr + len + cap, buffer en el heap
    let vista: &str = &duena;                  // vista: ptr + len, mira los bytes de `duena`

    println!("{duena} mide {} bytes", duena.len());
    println!("la vista dice {vista}");
} // aquí muere `duena` y se libera su buffer; `vista` ya había terminado su préstamo
