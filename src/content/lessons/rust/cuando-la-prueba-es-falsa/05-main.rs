fn main() {
    let mut numeros = vec![1, 2, 3, 4];
    let primero = numeros.as_ptr();
    numeros.push(5);
    println!("{}", unsafe { *primero });
}
