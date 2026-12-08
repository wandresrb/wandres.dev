pub mod sim;

use std::future::Future;

pub async fn unir<A: Future, B: Future>(a: A, b: B) -> (A::Output, B::Output) {
    let salida_a = a.await;
    let salida_b = b.await;
    (salida_a, salida_b)
}
