fn main() {
    let respuestas = ["25", "40", "1h", "15"];
    let mut total = 0;
    for texto in respuestas {
        let minutos: u32 = texto.parse().unwrap();
        total += minutos;
        println!("llevas {total} minutos");
    }
    println!("total: {total} minutos");
}
