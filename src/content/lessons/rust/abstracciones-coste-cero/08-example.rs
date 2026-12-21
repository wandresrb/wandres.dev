use std::hint::black_box;

#[inline(never)]              // conserva el simbolo para poder inspeccionarlo
fn producto(a: &[i64]) -> i64 {
    a.iter().product()
}

fn main() {
    let datos = black_box(vec![1_i64, 2, 3, 4, 5]);
    println!("{}", producto(black_box(&datos)));  // black_box impide que se plegue
}
