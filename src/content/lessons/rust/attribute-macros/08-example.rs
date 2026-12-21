// Lo que tu escribes:
// #[tokio::main]
// async fn main() { trabajo().await; }

// En lo que, a grandes rasgos, lo reescribe la macro:
fn main() {
    tokio::runtime::Runtime::new()
        .unwrap()
        .block_on(async { trabajo().await; });
}
