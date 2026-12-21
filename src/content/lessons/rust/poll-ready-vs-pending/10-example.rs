use std::pin::pin;
use std::task::Context;

fn block_on<F: Future>(futuro: F) -> F::Output {
    let mut futuro = pin!(futuro);                // fija el future (Rust 2024)
    let waker = waker_que_desbloquea_este_hilo();
    let mut cx = Context::from_waker(&waker);
    loop {
        match futuro.as_mut().poll(&mut cx) {
            Poll::Ready(v) => return v,            // termino: sal del bucle
            Poll::Pending => aparcar_hasta_wake(), // duerme; el waker despierta
        }
    }
}
