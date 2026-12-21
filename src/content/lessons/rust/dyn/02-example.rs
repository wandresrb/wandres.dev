fn area_total<T: Area>(figuras: &[T]) -> f64 {
    let mut total = 0.0;
    for f in figuras {
        total += f.area();
    }
    total
}
