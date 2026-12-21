use std::thread;

fn main() {
    let mut v = vec![0i32; 8];
    let (izq, der) = v.split_at_mut(4);   // dos &mut que no se solapan

    thread::scope(|s| {
        s.spawn(move || {
            for x in izq.iter_mut() { *x += 1; }   // este hilo posee la mitad izquierda
        });
        s.spawn(move || {
            for x in der.iter_mut() { *x += 2; }   // el otro, la derecha
        });
    });

    println!("{v:?}");   // [1, 1, 1, 1, 2, 2, 2, 2]
}
