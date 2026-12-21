// Esqueleto de un poll que respeta el protocolo:
fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<u32> {
    if self.hay_resultado() {
        Poll::Ready(self.tomar_resultado())   // termino: entrega el valor
    } else {
        self.registrar_waker(cx.waker());      // CLAUSULA 1: dispon el aviso...
        Poll::Pending                          // ...y solo entonces cede
    }
}
