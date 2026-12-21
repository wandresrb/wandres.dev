#[tokio::main]
async fn main() {
    console_subscriber::init(); // publica en el puerto 6669 por defecto
    // ... tu aplicacion ...
}
