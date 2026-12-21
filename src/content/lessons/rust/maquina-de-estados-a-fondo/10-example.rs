// Generador síncrono: crea un impl Iterator<Item = i32>
fn fibonacci() -> impl Iterator<Item = u64> {
    gen {
        let mut a = 0;
        let mut b = 1;
        loop {
            yield a; // suspende y entrega el valor al iterador
            let siguiente = a + b;
            a = b;
            b = siguiente;
        }
    }
}

// Generador asíncrono: produce un Stream / AsyncIterator
fn eventos_en_vivo() -> impl AsyncIterator<Item = Evento> {
    async gen {
        while let Some(msg) = recibir_red().await {
            yield parsear(msg);
        }
    }
}
