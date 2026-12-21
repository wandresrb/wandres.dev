use axum::{routing::get, Json, Router};
use serde::Serialize;

#[derive(Serialize)]
struct Estado {
    ok: bool,
    version: &'static str,
}

async fn salud() -> Json<Estado> {
    Json(Estado { ok: true, version: "1.0.0" })
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/salud", get(salud));
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    println!("escuchando en el puerto 3000");
    axum::serve(listener, app).await.unwrap();
}
