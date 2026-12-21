// Global, unico, abortante: para TODO el programa.
pub unsafe trait GlobalAlloc {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8;         // nulo si falla
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout);
}

// Por instancia, falible, componible: para UNA coleccion.
pub unsafe trait Allocator {
    fn allocate(&self, layout: Layout) -> Result<NonNull<[u8]>, AllocError>;
    unsafe fn deallocate(&self, ptr: NonNull<u8>, layout: Layout);
    // con impl por defecto: allocate_zeroed, grow, shrink, by_ref
}
