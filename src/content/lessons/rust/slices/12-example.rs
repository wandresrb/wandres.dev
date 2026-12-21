fn suma(datos: &[i32]) -> i32 {   // acepta cualquier secuencia contigua de i32
    datos.iter().sum()
}

fn main() {
    let array = [1, 2, 3];
    let vector = vec![4, 5, 6];
    println!("{}", suma(&array));      // [i32; 3] -> &[i32]
    println!("{}", suma(&vector));     // Vec<i32> -> &[i32] por coerción
    println!("{}", suma(&vector[1..])); // un sub-slice también encaja
}
