use pin_project::pin_project;
use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll};

#[pin_project]
pub struct Timeout<F> {
    #[pin]
    futuro: F,        // este campo hereda el estado de inmovilidad
    expirado: bool,   // este campo se proyecta como &mut bool normal
}

impl<F: Future> Future for Timeout<F> {
    type Output = Option<F::Output>;

    fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output> {
        // .project() consume el Pin y devuelve una vista proyectada
        let this = self.project();

        if *this.expirado {
            return Poll::Ready(None);
        }

        // `this.futuro` es ahora un `Pin<&mut F>` seguro:
        match this.futuro.poll(cx) {
            Poll::Ready(v) => Poll::Ready(Some(v)),
            Poll::Pending => Poll::Pending,
        }
    }
}
