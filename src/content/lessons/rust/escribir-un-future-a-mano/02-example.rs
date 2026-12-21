use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll};

struct Listo(u32);

impl Future for Listo {
    type Output = u32;

    fn poll(self: Pin<&mut Self>, _cx: &mut Context<'_>) -> Poll<u32> {
        Poll::Ready(self.0) // termina de inmediato; ni mira el Context
    }
}
