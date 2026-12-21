fn main() {
    // futures::executor::block_on conduce el future hasta Ready.
    futures::executor::block_on(async {
        Temporizador::nuevo(Duration::from_secs(1)).await;
        println!("un segundo despues");
    });
}
