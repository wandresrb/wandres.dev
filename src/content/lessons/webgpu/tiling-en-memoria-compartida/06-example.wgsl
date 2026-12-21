const T: u32 = 16u;     // invocaciones por lado
const R: u32 = 4u;      // elementos de C por invocacion y lado
const TB: u32 = T * R;  // 64: lado del bloque de C que calcula el workgroup

var<workgroup> tA: array<array<f32, TB>, TB>;   // no cabe: ver mas abajo
