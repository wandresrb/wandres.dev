use clap::Parser;
use std::path::PathBuf;

#[derive(Parser)]
#[command(version, about = "cuenta las lineas de un archivo")]
struct Args {
    /// ruta del archivo a leer
    ruta: PathBuf,
}

fn main() -> std::io::Result<()> {
    let args = Args::parse();
    let texto = std::fs::read_to_string(&args.ruta)?;
    println!("{} lineas", texto.lines().count());
    Ok(())
}
