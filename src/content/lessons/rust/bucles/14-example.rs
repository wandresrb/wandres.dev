let mut iter = IntoIterator::into_iter(cosa);
loop {
    match iter.next() {
        Some(x) => { /* cuerpo del for */ }
        None => break,
    }
}
