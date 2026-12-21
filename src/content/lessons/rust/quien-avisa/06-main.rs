struct Despertador(Thread);

impl Wake for Despertador {
    fn wake(self: Arc<Self>) {
        self.0.unpark();
    }
}

fn block_on<F: Future>(futuro: F) -> F::Output {
    let mut futuro = pin!(futuro);
    let waker = Waker::from(Arc::new(Despertador(thread::current())));
    let mut cx = Context::from_waker(&waker);
    loop {
        match futuro.as_mut().poll(&mut cx) {
            Poll::Ready(valor) => return valor,
            Poll::Pending => thread::park(),
        }
    }
}
