use std::pin::pin;
use std::future::Future;

async fn trabajo() -> u32 { 42 }

fn main() {
    // 1) En el stack, sin asignar heap: pin! ancla un local oculto.
    let en_stack = pin!(trabajo());
    // en_stack: Pin<&mut impl Future<Output = u32>>

    // 2) En el heap, como objeto de trait: Box::pin asigna y ancla.
    let en_heap: Pin<Box<dyn Future<Output = u32>>> = Box::pin(trabajo());

    let _ = (en_stack, en_heap);
}
