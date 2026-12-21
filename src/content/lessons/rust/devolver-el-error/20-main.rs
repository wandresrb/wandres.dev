use std::num::ParseIntError;

fn main() -> Result<(), ParseIntError> {
    let hilos = "cuatro".parse::<u32>()?;
    println!("arranco con {hilos} hilos");
    Ok(())
}
