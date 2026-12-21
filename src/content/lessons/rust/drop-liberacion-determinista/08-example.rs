fn main() {
    let pesado = String::from("un buffer grande");
    drop(pesado);          // se libera YA, no al final del scope
    // println!("{pesado}"); // ERROR: pesado fue movido a drop
}
