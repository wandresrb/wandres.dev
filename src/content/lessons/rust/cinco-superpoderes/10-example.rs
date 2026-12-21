union Bits {
    entero: u32,
    flotante: f32,
}

let b = Bits { entero: 0x3f80_0000 };
let f = unsafe { b.flotante };   // reinterpreta los mismos bits como f32
