std::panic::set_hook(Box::new(|info| {
    eprintln!("fallo fatal registrado: {info}");
}));
