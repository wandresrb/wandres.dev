type Futuro = Pin<Box<dyn Future<Output = ()> + Send>>;

struct Tarea {
    futuro: Mutex<Option<Futuro>>,
    cola: Sender<Arc<Tarea>>,
}

impl Wake for Tarea {
    fn wake(self: Arc<Self>) {
        let cola = self.cola.clone();
        let _ = cola.send(self);
    }
}

struct Ejecutor {
    cola: Receiver<Arc<Tarea>>,
    enviar: Sender<Arc<Tarea>>,
}

impl Ejecutor {
    fn new() -> Ejecutor {
        let (enviar, cola) = channel();
        Ejecutor { cola, enviar }
    }

    fn lanzar(&self, futuro: impl Future<Output = ()> + Send + 'static) {
        let tarea = Arc::new(Tarea {
            futuro: Mutex::new(Some(Box::pin(futuro))),
            cola: self.enviar.clone(),
        });
        self.enviar.send(tarea).unwrap();
    }

    fn correr(self) {
        drop(self.enviar);
        while let Ok(tarea) = self.cola.recv() {
            let mut ranura = tarea.futuro.lock().unwrap();
            if let Some(mut futuro) = ranura.take() {
                let waker = Waker::from(Arc::clone(&tarea));
                let mut cx = Context::from_waker(&waker);
                if futuro.as_mut().poll(&mut cx).is_pending() {
                    *ranura = Some(futuro);
                }
            }
        }
    }
}
