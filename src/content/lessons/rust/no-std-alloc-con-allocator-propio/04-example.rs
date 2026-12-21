use linked_list_allocator::LockedHeap;

#[global_allocator]
static HEAP: LockedHeap = LockedHeap::empty();

// En el arranque, cuando ya conoces la RAM libre (por el mapa del bootloader
// o el linker script), inicializas el heap con su base y su tamano:
unsafe fn init_heap(base: *mut u8, tam: usize) {
    unsafe { HEAP.lock().init(base, tam); }
}
