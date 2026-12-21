async fn la_primera<T>(a: impl Future<Output = T>, b: impl Future<Output = T>) -> T {
    let mut a = pin!(a);
    let mut b = pin!(b);
    poll_fn(|cx| {
        if let Poll::Ready(valor) = a.as_mut().poll(cx) {
            return Poll::Ready(valor);
        }
        b.as_mut().poll(cx)
    })
    .await
}

fn main() {
    let t0 = Instant::now();
    let gana = block_on(la_primera(descargar("a", 300), descargar("b", 200)));
    println!("gana {gana}");
    println!("{} ms", t0.elapsed().as_millis() / 100 * 100);
}
