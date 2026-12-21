async fn saludo() -> String {
    String::from("Hola")
}

async fn main() {
    let texto = saludo().await;
    println!("{texto}");
}
