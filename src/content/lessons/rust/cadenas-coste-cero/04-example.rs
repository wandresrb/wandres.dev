fn suma_pares_x10_manual(v: &[i32]) -> i32 {
    let mut total = 0;
    for &x in v {
        if x % 2 == 0 {
            total += x * 10;
        }
    }
    total
}
