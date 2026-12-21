fn claveDeI32(v: i32) -> u32 { return bitcast<u32>(v) ^ 0x80000000u; }
fn i32DeClave(k: u32) -> i32 { return bitcast<i32>(k ^ 0x80000000u); }
