fn primer_par(v: &[i32]) -> i32 {
    let Some(&n) = v.iter().find(|x| *x % 2 == 0) else {
        return -1;   // maneja la ausencia y sigue sin panico ni anidamiento
    };
    n
}
