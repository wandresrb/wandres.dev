fn partir(v: &mut [i32], mitad: usize) -> (&mut [i32], &mut [i32]) {
    (&mut v[..mitad], &mut v[mitad..])
}

fn main() {
    let mut v = [1, 2, 3, 4, 5, 6];
    let (izq, der) = partir(&mut v, 3);
    izq[0] = der[0];
    println!("{v:?}");
}
