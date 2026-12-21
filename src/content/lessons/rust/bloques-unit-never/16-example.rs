fn registra(msg: &str) {       // -> () implícito: termina, sin valor
    println!("[log] {msg}");
}

fn aborta(codigo: i32) -> ! {  // -> !: no vuelve jamás
    std::process::exit(codigo);
}
