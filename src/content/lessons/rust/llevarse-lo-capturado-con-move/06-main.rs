fn al_menos(minimo: usize) -> impl Fn(&str) -> bool {
    move |p| p.len() >= minimo
}
