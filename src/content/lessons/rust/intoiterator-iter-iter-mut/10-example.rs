let mut v = vec![1, 2, 3];
for x in v.iter_mut() {
    *x *= 10;                 // x es &mut i32: modifico el elemento real
}
// v == [10, 20, 30], sigue siendo mia

let total: i32 = v.iter().sum();   // la leo sin consumirla
