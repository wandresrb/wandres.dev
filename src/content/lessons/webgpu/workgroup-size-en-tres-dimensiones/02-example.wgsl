@compute @workgroup_size(64)        fn a() { }   // 64 x 1 x 1 = 64 invocaciones
@compute @workgroup_size(8, 8)      fn b() { }   //  8 x 8 x 1 = 64 invocaciones
@compute @workgroup_size(4, 4, 4)   fn c() { }   //  4 x 4 x 4 = 64 invocaciones
