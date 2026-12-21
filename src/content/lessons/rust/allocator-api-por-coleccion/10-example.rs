// Un allocator de prueba que rechaza toda peticion: fuerza el camino de OOM.
struct SiempreFalla;

unsafe impl Allocator for SiempreFalla {
    fn allocate(&self, _: Layout) -> Result<NonNull<[u8]>, AllocError> {
        Err(AllocError)                 // cada reserva falla, a propósito
    }
    unsafe fn deallocate(&self, _: NonNull<u8>, _: Layout) {}
}
// Un Vec::new_in(SiempreFalla) mas try_reserve devuelve Err de inmediato,
// probando que tu manejo de la falta de memoria es correcto.
