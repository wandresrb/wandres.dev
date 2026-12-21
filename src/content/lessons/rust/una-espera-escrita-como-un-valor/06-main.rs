use std::future::Future;
use std::pin::{Pin, pin};
use std::task::{Context, Poll, Waker};

struct Respuesta {
    faltan: u32,
    texto: &'static str,
}

impl Future for Respuesta {
    type Output = &'static str;

    fn poll(mut self: Pin<&mut Self>, _cx: &mut Context<'_>) -> Poll<&'static str> {
        if self.faltan == 0 {
            Poll::Ready(self.texto)
        } else {
            self.faltan -= 1;
            Poll::Pending
        }
    }
}

fn main() {
    let mut respuesta = pin!(Respuesta { faltan: 2, texto: "Ada" });
    let mut cx = Context::from_waker(Waker::noop());
    for vuelta in 1..=3 {
        let estado = respuesta.as_mut().poll(&mut cx);
        println!("poll {vuelta}: {estado:?}");
    }
}
