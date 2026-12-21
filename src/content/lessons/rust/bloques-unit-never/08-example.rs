fn siempre_falla() -> ! {   // el `-> !` promete: esta función no retorna
    panic!("algo va muy mal");
}

fn bucle_eterno() -> ! {
    loop { /* nunca hay break */ }
}
