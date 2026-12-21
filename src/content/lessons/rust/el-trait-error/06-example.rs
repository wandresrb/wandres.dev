fn informar(e: &dyn Error) {
    eprintln!("error: {e}");
    let mut actual = e.source();
    while let Some(causa) = actual {
        eprintln!("  causado por: {causa}");
        actual = causa.source();
    }
}
