use std::slice;

fn partir(v: &mut [i32], mitad: usize) -> (&mut [i32], &mut [i32]) {
    let largo = v.len();
    assert!(mitad <= largo);
    let p = v.as_mut_ptr();
    unsafe {
        (
            slice::from_raw_parts_mut(p, mitad),
            slice::from_raw_parts_mut(p.add(mitad), largo - mitad),
        )
    }
}

fn main() {
    let mut v = [1, 2, 3, 4, 5, 6];
    let (izq, der) = partir(&mut v, 3);
    for (a, b) in izq.iter_mut().zip(der.iter()) {
        *a += *b;
    }
    println!("{v:?}");
}
