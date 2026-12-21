fn main() {
    let mut v = vec![1, 2, 3];
    v.push(v.len() as i32);  // `push` quiere &mut v; `v.len()` necesita &v ANTES
    println!("{v:?}");       // [1, 2, 3, 3]
}
