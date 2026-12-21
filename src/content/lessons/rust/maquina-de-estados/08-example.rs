// Version conceptual (no compila tal cual): revela el salto entre estados.
fn poll(&mut self, cx: &mut Context<'_>) -> Poll<String> {
    loop {
        match &mut self.estado {
            Estado::Inicio { id } => {
                self.estado = Estado::EsperandoNombre(leer_nombre(*id));
            }
            Estado::EsperandoNombre(fut) => match fut.poll(cx) {
                Poll::Pending => return Poll::Pending,        // cede el control
                Poll::Ready(nombre) => {                      // avanza al siguiente
                    self.estado = Estado::EsperandoSaludo(componer(nombre));
                }
            },
            Estado::EsperandoSaludo(fut) => match fut.poll(cx) {
                Poll::Pending => return Poll::Pending,
                Poll::Ready(saludo) => return Poll::Ready(saludo),
            },
        }
    }
}
