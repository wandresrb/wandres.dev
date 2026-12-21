use kernel::sync::{new_spinlock, SpinLock};

#[pin_data]
struct Cola {
    #[pin]
    pendientes: SpinLock<KVec<u32>>,   // contexto atomico: la seccion no duerme
}
