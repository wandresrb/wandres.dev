struct Flags {
    unsigned activo   : 1;   // 1 bit
    unsigned prioridad: 3;   // 3 bits (0-7)
    unsigned tipo     : 4;   // 4 bits
};                            // cabe en 1 byte en vez de 3 unsigned
