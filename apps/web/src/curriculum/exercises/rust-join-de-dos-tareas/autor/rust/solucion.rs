pub mod sim;

use std::future::{Future, poll_fn};
use std::pin::pin;
use std::task::Poll;

pub async fn unir<A: Future, B: Future>(a: A, b: B) -> (A::Output, B::Output) {
    let mut a = pin!(a);
    let mut b = pin!(b);
    let mut salida_a = None;
    let mut salida_b = None;
    poll_fn(|cx| {
        if salida_a.is_none() {
            if let Poll::Ready(valor) = a.as_mut().poll(cx) {
                salida_a = Some(valor);
            }
        }
        if salida_b.is_none() {
            if let Poll::Ready(valor) = b.as_mut().poll(cx) {
                salida_b = Some(valor);
            }
        }
        if salida_a.is_some() && salida_b.is_some() {
            Poll::Ready((salida_a.take().unwrap(), salida_b.take().unwrap()))
        } else {
            Poll::Pending
        }
    })
    .await
}
