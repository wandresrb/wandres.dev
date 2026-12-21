fn suma<const N: usize>(a: [i32; N], b: [i32; N]) -> [i32; N] {
    let mut r = [0; N];
    let mut i = 0;
    while i < N {
        r[i] = a[i] + b[i];
        i += 1;
    }
    r
}

fn main() {
    let _ = suma([1, 2, 3], [4, 5, 6]);   // OK, ambos [i32; 3]
    // let _ = suma([1, 2, 3], [4, 5]);   // ERROR: los tamanos N no coinciden
}
