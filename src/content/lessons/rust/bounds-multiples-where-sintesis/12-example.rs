trait ClienteApi {
    async fn consultar(&self, query: &str) -> Respuesta;
}
