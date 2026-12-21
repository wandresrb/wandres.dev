use std::cell::Cell;
use std::mem::size_of;

assert_eq!(size_of::<Cell<u32>>(), size_of::<u32>());   // sin bytes de mas
assert_eq!(size_of::<Cell<[u8; 16]>>(), 16);            // exactamente el contenido
