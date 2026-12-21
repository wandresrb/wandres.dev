fn main() {
    let t0 = Instant::now();
    block_on(async {
        let a = descargar("a", 300).await;
        let b = descargar("b", 200).await;
        println!("{a} y {b}");
    });
    println!("{} ms", t0.elapsed().as_millis() / 100 * 100);
}
