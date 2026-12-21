fn main() {
    let respuestas = ["25", "40", "1h", "15"];
    let mut total = 0;
    for texto in respuestas {
        match texto.parse::<u32>() {
            Ok(minutos) => total += minutos,
            Err(error) => println!("«{texto}» no es un número de minutos: {error}"),
        }
    }
    println!("total: {total} minutos");
}
