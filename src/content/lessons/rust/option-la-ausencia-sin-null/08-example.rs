fn main() {
    let entrada = "alias=";
    match entrada.split_once('=') {
        Some((nombre, valor)) => {
            let propio = String::from(valor);
            println!("campo {nombre}: valor presente {propio:?}");
        }
        None => println!("no se encontró un valor"),
    }
}
