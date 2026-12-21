fn main() {
    tokio::runtime::Runtime::new().unwrap().block_on(async {
        println!("hola desde una tarea async");
    });
}
