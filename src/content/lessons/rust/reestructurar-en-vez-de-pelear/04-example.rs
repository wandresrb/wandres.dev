fn main() {
    let mut datos = [1, 2, 3, 4, 5, 6];
    let (izq, der) = datos.split_at_mut(3);  // dos slices mutables disjuntos
    izq[0] += 100;
    der[0] += 200;
    println!("{datos:?}");  // [101, 2, 3, 204, 5, 6]
}
