use std::sync::{Arc, Mutex};
use std::task::Waker;
use std::thread;
use std::time::Duration;

struct Estado {
    completado: bool,
    waker: Option<Waker>,
}

struct Temporizador {
    estado: Arc<Mutex<Estado>>,
}

impl Temporizador {
    fn nuevo(duracion: Duration) -> Self {
        let estado = Arc::new(Mutex::new(Estado { completado: false, waker: None }));
        let compartido = Arc::clone(&estado);
        thread::spawn(move || {
            thread::sleep(duracion);                 // la espera real, fuera del executor
            let mut guardia = compartido.lock().unwrap();
            guardia.completado = true;
            if let Some(waker) = guardia.waker.take() {
                waker.wake();                        // avisa: ya puede avanzar
            }
        });
        Temporizador { estado }
    }
}

impl Future for Temporizador {
    type Output = ();

    fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        let mut guardia = self.estado.lock().unwrap();
        if guardia.completado {
            Poll::Ready(())
        } else {
            // Guarda SIEMPRE el waker mas reciente antes de ceder.
            guardia.waker = Some(cx.waker().clone());
            Poll::Pending
        }
    }
}
