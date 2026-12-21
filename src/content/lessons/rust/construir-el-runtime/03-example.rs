fn main() {
    tokio::runtime::Builder::new_multi_thread()
        .enable_all()          // activa driver de E/S y timer
        .build()
        .unwrap()
        .block_on(async {
            trabajo().await;
        });
}
