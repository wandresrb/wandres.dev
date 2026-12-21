let handle = thread::spawn(|| panic!("algo se rompio dentro"));

match handle.join() {
    Ok(()) => println!("termino sin incidentes"),
    Err(carga) => {
        if let Some(msg) = carga.downcast_ref::<&str>() {
            println!("el hilo entro en panico: {msg}");
        }
    }
}
