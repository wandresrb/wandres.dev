#[derive(Debug, Clone, Copy)]
struct Coord { x: i32, y: i32 }   // solo campos Copy, así que puede ser Copy

let p = Coord { x: 1, y: 2 };
let q = p;                        // COPIA implícita; 'p' sigue válido
