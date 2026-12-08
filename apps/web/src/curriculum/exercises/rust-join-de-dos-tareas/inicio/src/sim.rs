use std::cell::RefCell;
use std::future::Future;
use std::pin::{Pin, pin};
use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::task::{Context, Poll, Wake, Waker};

#[derive(Default)]
pub struct Bitacora {
    notas: RefCell<Vec<String>>,
}

impl Bitacora {
    pub fn new() -> Bitacora {
        Bitacora::default()
    }

    pub fn anotar(&self, nota: impl Into<String>) {
        self.notas.borrow_mut().push(nota.into());
    }

    pub fn notas(&self) -> Vec<String> {
        self.notas.borrow().clone()
    }
}

pub struct Esperar {
    faltan: u32,
    terminada: bool,
}

pub fn esperar(vueltas: u32) -> Esperar {
    Esperar {
        faltan: vueltas,
        terminada: false,
    }
}

impl Future for Esperar {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        if self.terminada {
            panic!("poll de una espera que ya terminó");
        }
        if self.faltan > 0 {
            self.faltan -= 1;
            cx.waker().wake_by_ref();
            return Poll::Pending;
        }
        self.terminada = true;
        Poll::Ready(())
    }
}

struct Bandera(AtomicBool);

impl Wake for Bandera {
    fn wake(self: Arc<Self>) {
        self.0.store(true, Ordering::SeqCst);
    }
}

pub fn ejecutar<F: Future>(futuro: F) -> (F::Output, u32) {
    let mut futuro = pin!(futuro);
    let bandera = Arc::new(Bandera(AtomicBool::new(false)));
    let waker = Waker::from(Arc::clone(&bandera));
    let mut cx = Context::from_waker(&waker);
    let mut vueltas = 0;
    loop {
        vueltas += 1;
        bandera.0.store(false, Ordering::SeqCst);
        if let Poll::Ready(valor) = futuro.as_mut().poll(&mut cx) {
            return (valor, vueltas);
        }
        if !bandera.0.load(Ordering::SeqCst) {
            panic!("la tarea devolvió Pending y nadie la despertó: esperaría para siempre");
        }
        if vueltas >= 10_000 {
            panic!("la tarea sigue en Pending después de 10000 vueltas");
        }
    }
}
