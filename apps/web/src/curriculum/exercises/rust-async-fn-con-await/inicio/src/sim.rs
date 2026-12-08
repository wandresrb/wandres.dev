use std::cell::RefCell;
use std::future::Future;
use std::pin::{Pin, pin};
use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::task::{Context, Poll, Wake, Waker};

#[derive(Debug, Clone, PartialEq)]
pub struct Pagina {
    pub texto: String,
    pub imagen: Option<String>,
}

struct Recurso {
    ruta: String,
    pagina: Pagina,
    demora: u32,
}

pub struct Servidor {
    recursos: Vec<Recurso>,
    bitacora: RefCell<Vec<String>>,
}

impl Servidor {
    pub fn new() -> Servidor {
        Servidor {
            recursos: Vec::new(),
            bitacora: RefCell::new(Vec::new()),
        }
    }

    pub fn con(mut self, ruta: &str, texto: &str, imagen: Option<&str>, demora: u32) -> Servidor {
        self.recursos.push(Recurso {
            ruta: ruta.to_string(),
            pagina: Pagina {
                texto: texto.to_string(),
                imagen: imagen.map(str::to_string),
            },
            demora,
        });
        self
    }

    pub fn pedir(&self, ruta: &str) -> Espera<'_, Option<Pagina>> {
        let recurso = self.recursos.iter().find(|r| r.ruta == ruta);
        Espera {
            servidor: self,
            nota: format!("pedir {ruta}"),
            faltan: recurso.map_or(1, |r| r.demora),
            valor: Some(recurso.map(|r| r.pagina.clone())),
            empezada: false,
        }
    }

    pub fn anotar(&self, ruta: &str) -> Espera<'_, ()> {
        Espera {
            servidor: self,
            nota: format!("anotar {ruta}"),
            faltan: 1,
            valor: Some(()),
            empezada: false,
        }
    }

    pub fn bitacora(&self) -> Vec<String> {
        self.bitacora.borrow().clone()
    }
}

impl Default for Servidor {
    fn default() -> Servidor {
        Servidor::new()
    }
}

pub struct Espera<'a, T> {
    servidor: &'a Servidor,
    nota: String,
    faltan: u32,
    valor: Option<T>,
    empezada: bool,
}

impl<T: Unpin> Future for Espera<'_, T> {
    type Output = T;

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<T> {
        if !self.empezada {
            self.empezada = true;
            let nota = self.nota.clone();
            self.servidor.bitacora.borrow_mut().push(nota);
        }
        if self.faltan > 0 {
            self.faltan -= 1;
            cx.waker().wake_by_ref();
            return Poll::Pending;
        }
        match self.valor.take() {
            Some(valor) => Poll::Ready(valor),
            None => panic!("poll de una espera que ya terminó"),
        }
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
