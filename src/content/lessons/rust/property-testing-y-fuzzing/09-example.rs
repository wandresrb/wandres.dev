// fuzz/fuzz_targets/mi_parser.rs
#![no_main]
use libfuzzer_sys::fuzz_target;

fuzz_target!(|data: &[u8]| {
    let _ = micrate::parsear(data);   // no debe entrar en panico ni provocar UB
});
