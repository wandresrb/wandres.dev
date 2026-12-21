#![no_std]
// En un microcontrolador no hay std, pero el trait Future vive en core:
use core::future::Future;
// La sintaxis async y .await funciona igual; solo cambia el motor que la conduce.
