fn main() {
    let grande = String::from("un texto muy largo");
    drop(grande);
    println!("listo");
}
