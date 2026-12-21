unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
    println!("pido {} bytes", layout.size()); // PELIGRO: println puede asignar
    unsafe { System.alloc(layout) }
}
