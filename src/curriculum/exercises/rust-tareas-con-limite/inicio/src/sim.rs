use std::cell::RefCell;
use std::future::Future;
use std::pin::{Pin, pin};
use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::task::{Context, Poll, Wake, Waker};

#[derive(Debug, Clone, PartialEq)]
pub enum Fallo {
    NoExiste(String),
}

struct Archivo {
    ruta: String,
    bytes: usize,
    demora: u64,
}

#[derive(Default)]
struct Estado {
    reloj: u64,
    en_vuelo: usize,
    maximo: usize,
    alarmas: Vec<(u64, Waker)>,
}

#[derive(Default)]
pub struct Red {
    archivos: Vec<Archivo>,
    estado: RefCell<Estado>,
}

impl Red {
    pub fn new() -> Red {
        Red::default()
    }

    pub fn con(mut self, ruta: &str, bytes: usize, demora: u64) -> Red {
        self.archivos.push(Archivo {
            ruta: ruta.to_string(),
            bytes,
            demora,
        });
        self
    }

    pub fn descargar(&self, ruta: &str) -> Descarga<'_> {
        let archivo = self.archivos.iter().find(|a| a.ruta == ruta);
        Descarga {
            red: self,
            demora: archivo.map_or(1, |a| a.demora),
            resultado: Some(archivo.map(|a| a.bytes).ok_or(Fallo::NoExiste(ruta.to_string()))),
            termina: None,
        }
    }

    pub fn reloj(&self) -> u64 {
        self.estado.borrow().reloj
    }

    pub fn maximo_en_vuelo(&self) -> usize {
        self.estado.borrow().maximo
    }
}

pub struct Descarga<'a> {
    red: &'a Red,
    demora: u64,
    resultado: Option<Result<usize, Fallo>>,
    termina: Option<u64>,
}

impl Future for Descarga<'_> {
    type Output = Result<usize, Fallo>;

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Result<usize, Fallo>> {
        if self.resultado.is_none() {
            panic!("poll de una descarga que ya terminó");
        }
        let red = self.red;
        let mut estado = red.estado.borrow_mut();
        let termina = match self.termina {
            Some(t) => t,
            None => {
                estado.en_vuelo += 1;
                estado.maximo = estado.maximo.max(estado.en_vuelo);
                estado.reloj + self.demora
            }
        };
        if estado.reloj >= termina {
            estado.en_vuelo -= 1;
            drop(estado);
            self.termina = None;
            return Poll::Ready(self.resultado.take().unwrap());
        }
        estado.alarmas.push((termina, cx.waker().clone()));
        drop(estado);
        self.termina = Some(termina);
        Poll::Pending
    }
}

impl Drop for Descarga<'_> {
    fn drop(&mut self) {
        if self.termina.is_some() {
            self.red.estado.borrow_mut().en_vuelo -= 1;
        }
    }
}

struct Bandera(AtomicBool);

impl Wake for Bandera {
    fn wake(self: Arc<Self>) {
        self.0.store(true, Ordering::SeqCst);
    }
}

pub fn ejecutar<F: Future>(red: &Red, futuro: F) -> F::Output {
    let mut futuro = pin!(futuro);
    let bandera = Arc::new(Bandera(AtomicBool::new(false)));
    let waker = Waker::from(Arc::clone(&bandera));
    let mut cx = Context::from_waker(&waker);
    for _ in 0..100_000 {
        bandera.0.store(false, Ordering::SeqCst);
        if let Poll::Ready(valor) = futuro.as_mut().poll(&mut cx) {
            return valor;
        }
        if bandera.0.load(Ordering::SeqCst) {
            continue;
        }
        let mut estado = red.estado.borrow_mut();
        let Some(proxima) = estado.alarmas.iter().map(|(t, _)| *t).min() else {
            panic!("la tarea devolvió Pending y nadie la va a despertar: esperaría para siempre");
        };
        estado.reloj = estado.reloj.max(proxima);
        let reloj = estado.reloj;
        let (suenan, quedan) = std::mem::take(&mut estado.alarmas)
            .into_iter()
            .partition(|(t, _)| *t <= reloj);
        estado.alarmas = quedan;
        drop(estado);
        for (_, w) in suenan {
            w.wake();
        }
    }
    panic!("la tarea sigue en Pending después de 100000 vueltas");
}
