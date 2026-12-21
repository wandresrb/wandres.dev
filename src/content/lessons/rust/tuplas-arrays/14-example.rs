fn suma(datos: &[i32]) -> i32 {      // acepta slice: sirve a arrays y Vec
    datos.iter().sum()
}

fn main() {
    let arr = [1, 2, 3, 4];
    println!("{}", suma(&arr));       // el array se presta como &[i32]
}
