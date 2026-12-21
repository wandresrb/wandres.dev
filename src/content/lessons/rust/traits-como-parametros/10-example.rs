fn contador_par(desde: u32) -> impl Iterator<Item = u32> {
    (desde..).step_by(2)
}

fn multiplicador(factor: i32) -> impl Fn(i32) -> i32 {
    move |x| x * factor
}
