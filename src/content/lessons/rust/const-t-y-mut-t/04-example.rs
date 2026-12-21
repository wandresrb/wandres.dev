let mut n = 10_i32;
let pc: *const i32 = &n;
let pm: *mut i32 = pc.cast_mut();   // const a mut, sin ceremonia
unsafe { *pm = 20; }                // el tipo lo permite; la validez la juras tu
