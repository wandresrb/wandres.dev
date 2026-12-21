#![no_std]

use core::cmp::max;              // antes: std::cmp::max
use core::fmt::{self, Write};    // la maquinaria de formato vive en core

fn mayor(a: i32, b: i32) -> i32 {
    max(a, b)                    // calculo puro: core basta y sobra
}
