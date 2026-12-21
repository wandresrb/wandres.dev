use std::sync::atomic::{AtomicU64, Ordering};

static PETICIONES: AtomicU64 = AtomicU64::new(0);

PETICIONES.fetch_add(1, Ordering::Relaxed);   // incremento atomico, sin lock
let total = PETICIONES.load(Ordering::Relaxed);
