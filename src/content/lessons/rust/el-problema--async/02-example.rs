let mut hilos = Vec::new();
for ruta in rutas {
    hilos.push(thread::spawn(move || descargar(ruta)));
}
