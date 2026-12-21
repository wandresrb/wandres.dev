// El viejo apaño: un Fn que devuelve un future.
fn hazlo<F, Fut>(f: F) where F: Fn(u32) -> Fut, Fut: Future<Output = ()> {
    // ...
}
