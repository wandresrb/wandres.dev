fn main() {
    let mut v = vec![1, 2, 3];
    unsafe {
        let a = &mut v;
        let b = &mut v;   // ERROR: no puedes prestar `v` como mutable dos veces
        a.push(4);
        b.push(5);
    }
}
