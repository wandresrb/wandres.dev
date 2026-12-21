// Version conceptual del poll generado (no compila tal cual):
fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<String> {
    loop {
        match self.estado() {
            Inicio { id } => {
                // arranca el primer sub-future y transita
                let fut1 = leer_nombre(*id);
                self.pasar_a(TrasLeer { fut1 });
            }
            TrasLeer { fut1 } => match fut1.poll(cx) {
                Poll::Pending => return Poll::Pending,   // cede: nada que hacer aun
                Poll::Ready(nombre) => {
                    let fut2 = componer(&nombre);
                    self.pasar_a(TrasComponer { fut2, nombre });
                }
            },
            TrasComponer { fut2, .. } => match fut2.poll(cx) {
                Poll::Pending => return Poll::Pending,
                Poll::Ready(saludo) => {
                    self.pasar_a(Terminado);
                    return Poll::Ready(saludo);          // termino
                }
            },
            Terminado => panic!("future sondeado tras completarse"),
        }
    }
}
