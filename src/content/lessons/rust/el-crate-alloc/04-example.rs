use core::alloc::{GlobalAlloc, Layout};

struct MiAsignador;

unsafe impl GlobalAlloc for MiAsignador {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        // pedir layout.size() bytes con alineacion layout.align()
        // devolver el puntero al bloque, o null si no hay memoria
        todo!()
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        // liberar el bloque que encabeza ptr, del mismo layout
        todo!()
    }
}

#[global_allocator]
static ASIGNADOR: MiAsignador = MiAsignador;
