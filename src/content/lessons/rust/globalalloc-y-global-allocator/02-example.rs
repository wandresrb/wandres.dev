use std::alloc::{alloc, dealloc, Layout};

let layout = Layout::new::<u64>();        // tamano y alineacion de un u64
let p = unsafe { alloc(layout) } as *mut u64;
if p.is_null() { std::alloc::handle_alloc_error(layout); }
unsafe { p.write(7); }                    // escribe en memoria sin inicializar
assert_eq!(unsafe { *p }, 7);
unsafe { dealloc(p as *mut u8, layout); } // devuelve el bloque
