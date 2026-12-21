#![no_std]
#![no_main]

extern crate alloc;                 // trae el crate alloc

use alloc::boxed::Box;
use alloc::vec::Vec;
use alloc::string::String;

fn construir() -> Vec<u32> {         // Vec en metal desnudo
    let mut v = Vec::new();
    v.push(1);
    v.push(2);
    let _b = Box::new(99u32);        // Box sobre tu propio heap
    v
}
