use std::alloc::{GlobalAlloc, Layout, System};
use std::sync::atomic::{AtomicUsize, Ordering};

struct Contador;

static VIVOS: AtomicUsize = AtomicUsize::new(0);      // bytes asignados ahora mismo
static PICO: AtomicUsize = AtomicUsize::new(0);       // maximo historico
static ASIGNACIONES: AtomicUsize = AtomicUsize::new(0);

unsafe impl GlobalAlloc for Contador {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        let p = unsafe { System.alloc(layout) };      // delega en el sistema
        if !p.is_null() {
            let previo = VIVOS.fetch_add(layout.size(), Ordering::Relaxed);
            ASIGNACIONES.fetch_add(1, Ordering::Relaxed);
            PICO.fetch_max(previo + layout.size(), Ordering::Relaxed);
        }
        p
    }

    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        unsafe { System.dealloc(ptr, layout) };
        VIVOS.fetch_sub(layout.size(), Ordering::Relaxed);
    }
}

#[global_allocator]
static GLOBAL: Contador = Contador;
