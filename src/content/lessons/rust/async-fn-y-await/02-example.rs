async fn leer_usuario(id: u64) -> String {
    format!("usuario-{id}")
}

// El compilador la reescribe, en esencia, a esto:
fn leer_usuario(id: u64) -> impl Future<Output = String> {
    async move { format!("usuario-{id}") }
}
