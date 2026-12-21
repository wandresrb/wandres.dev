pub struct Dormir {
    ms: u64,
    estado: Option<Arc<Mutex<Estado>>>,
}

struct Estado {
    listo: bool,
    waker: Option<Waker>,
}

impl Future for Dormir {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        let ms = self.ms;
        let estado = self.estado.get_or_insert_with(|| {
            let estado = Arc::new(Mutex::new(Estado { listo: false, waker: None }));
            let reloj = Arc::clone(&estado);
            thread::spawn(move || {
                thread::sleep(Duration::from_millis(ms));
                let mut e = reloj.lock().unwrap();
                e.listo = true;
                if let Some(waker) = e.waker.take() {
                    waker.wake();
                }
            });
            estado
        });
        let mut e = estado.lock().unwrap();
        if e.listo {
            Poll::Ready(())
        } else {
            e.waker = Some(cx.waker().clone());
            Poll::Pending
        }
    }
}
