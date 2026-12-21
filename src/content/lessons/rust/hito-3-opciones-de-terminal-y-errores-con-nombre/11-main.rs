use std::{env, io, process};

fn main() {
    let args: Vec<String> = env::args().skip(1).collect();
    let args: Vec<&str> = args.iter().map(|a| a.as_str()).collect();
    let corpus = io::read_to_string(io::stdin()).unwrap();
    match buscador::ejecutar(&args, &corpus) {
        Ok(salida) => print!("{salida}"),
        Err(error) => {
            eprintln!("error: {error:?}");
            eprintln!("uso: buscador [-c | -l] [-i] PALABRA < corpus.txt");
            process::exit(2);
        }
    }
}
