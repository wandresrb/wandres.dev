let f : f32 = 1.0;
let bits : u32 = bitcast<u32>(f);      // 0x3f800000
let vuelta : f32 = bitcast<f32>(bits); // 1.0 otra vez
