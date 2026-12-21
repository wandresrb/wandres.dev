fn block_on<F: Future>(futuro: F) -> F::Output {
    let mut futuro = pin!(futuro);
    let mut cx = Context::from_waker(Waker::noop());
    let mut vuelta = 1;
    loop {
        match futuro.as_mut().poll(&mut cx) {
            Poll::Ready(valor) => return valor,
            Poll::Pending => println!("poll {vuelta}: Pending"),
        }
        vuelta += 1;
    }
}
