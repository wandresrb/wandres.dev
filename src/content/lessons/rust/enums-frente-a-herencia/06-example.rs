// Asi, casi al pie de la letra, estan definidos en la std
enum Option<T> {
    None,
    Some(T),
}

enum Result<T, E> {
    Ok(T),
    Err(E),
}
