// bindings_generated.rs  (lo produce bindgen, simplificado)
extern "C" {
    pub fn mutex_lock(lock: *mut mutex);
    pub fn mutex_unlock(lock: *mut mutex);
}
#[repr(C)]
pub struct mutex {
    pub owner: atomic_long_t,
    /* ...campos generados desde el struct C... */
}
