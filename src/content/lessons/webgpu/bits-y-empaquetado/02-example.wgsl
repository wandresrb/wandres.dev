let banderas : u32 = 0b1011u;
let tiene = (banderas & 0b0010u) != 0u;    // comprobar un bit
let puesto = banderas | 0b0100u;           // poner un bit
let quitado = banderas & ~0b0001u;         // quitar un bit
let cambiado = banderas ^ 0b1000u;         // invertir un bit
