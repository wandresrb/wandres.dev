use core::alloc::{GlobalAlloc, Layout};
use core::cell::UnsafeCell;
use core::sync::atomic::{AtomicUsize, Ordering};

const TAM: usize = 64 * 1024;              // 64 KiB de heap, en la RAM del binario

struct BumpHeap {
    memoria: UnsafeCell<[u8; TAM]>,
    siguiente: AtomicUsize,               // desplazamiento del proximo hueco libre
}

unsafe impl Sync for BumpHeap {}          // afirmo que el acceso concurrente es seguro

unsafe impl GlobalAlloc for BumpHeap {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        let base = self.memoria.get() as usize;
        let mut actual = self.siguiente.load(Ordering::Relaxed);
        loop {
            let inicio = (base + actual + layout.align() - 1) & !(layout.align() - 1);
            let fin = inicio + layout.size();
            if fin > base + TAM {
                return core::ptr::null_mut();          // sin memoria: devuelve nulo
            }
            match self.siguiente.compare_exchange_weak(
                actual, fin - base, Ordering::Relaxed, Ordering::Relaxed,
            ) {
                Ok(_) => return inicio as *mut u8,
                Err(previo) => actual = previo,         // otro hilo gano: reintenta
            }
        }
    }
    unsafe fn dealloc(&self, _ptr: *mut u8, _layout: Layout) {}  // bump puro: no libera
}

#[global_allocator]
static HEAP: BumpHeap = BumpHeap {
    memoria: UnsafeCell::new([0; TAM]),
    siguiente: AtomicUsize::new(0),
};
