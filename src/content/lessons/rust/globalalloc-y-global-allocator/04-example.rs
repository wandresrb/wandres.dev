pub unsafe trait GlobalAlloc {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8;
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout);

    // con implementacion por defecto:
    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 { /* alloc + poner a cero */ }
    unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, nuevo: usize) -> *mut u8 { /* ... */ }
}
