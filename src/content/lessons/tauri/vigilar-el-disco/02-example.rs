// agrupar: esperar a que se calme antes de actuar
let mut pendiente: Option<Instant> = None;

// en el bucle de eventos
pendiente = Some(Instant::now());

// y en otro sitio, cada 100 ms
if let Some(t) = pendiente {
    if t.elapsed() > Duration::from_millis(300) {
        pendiente = None;
        recargar_de_verdad();      // una vez, no cinco
    }
}
