struct CuentaAtras {
    restantes: u32,
}

impl Future for CuentaAtras {
    type Output = ();

    fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        let este = self.get_mut(); // valido: CuentaAtras es Unpin
        if este.restantes == 0 {
            Poll::Ready(())
        } else {
            println!("faltan {}", este.restantes);
            este.restantes -= 1;
            cx.waker().wake_by_ref(); // pide ser reencolada de inmediato
            Poll::Pending
        }
    }
}
