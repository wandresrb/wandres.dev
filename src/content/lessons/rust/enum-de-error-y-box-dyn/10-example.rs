let err: Box<dyn Error> = cargar_puerto("cfg.txt").unwrap_err();
if let Some(io) = err.downcast_ref::<std::io::Error>() {
    eprintln!("fue un fallo de E/S concreto: {io}");
}
