// la capa de red decide si esta petición lleva credenciales
fn peticion(&self, destino: &Destino) -> RequestBuilder {
    let b = self.cliente.request(destino.metodo(), destino.url());
    if destino.es_nuestro_servicio() { b.bearer_auth(self.testigo()) } else { b }
}
