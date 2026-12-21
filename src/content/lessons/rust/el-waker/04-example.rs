use std::task::{Context, Poll, Waker};

fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
    if self.listo() {
        Poll::Ready(())
    } else {
        // Clona el waker de ESTA tarea y guárdalo donde el mundo exterior lo alcance.
        let waker: Waker = cx.waker().clone();
        self.guardar_waker(waker);
        Poll::Pending
    }
}
