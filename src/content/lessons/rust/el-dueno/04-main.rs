fn main() {
    let nombre = String::from("Ada");
    println!("{nombre}");
    let numero = 7;
    {
        let apellido = String::from("Lovelace");
        println!("{numero} {apellido}");
    }
    println!("fin");
}
