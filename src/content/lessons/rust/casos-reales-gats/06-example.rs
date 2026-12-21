trait Cliente {
    async fn pedir(&self, url: &str) -> String;   // estabilizado en Rust 1.75
}
