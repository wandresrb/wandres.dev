use std::future::Future;
use std::pin::pin;
use std::task::{Context, Poll};

fn bloquear_hasta_listo<F: Future>(fut: F) -> F::Output {
    let mut fut = pin!(fut);                    // anclamos en el stack: Pin<&mut F>
    let waker = crear_waker();                  // un Waker que reprograma el poll
    let mut cx = Context::from_waker(&waker);
    loop {
        match fut.as_mut().poll(&mut cx) {      // poll exige Pin<&mut F>: as_mut lo entrega
            Poll::Ready(valor) => return valor, // el futuro produjo su Output
            Poll::Pending => aparcar(&waker),   // suspendido: esperar la notificacion
        }
    }
}
