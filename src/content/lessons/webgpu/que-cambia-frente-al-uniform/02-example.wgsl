// Solo lectura. Se puede leer desde cualquier etapa, incluida vertex.
@group(0) @binding(0) var<storage, read> luces : array<Luz>;

// Lectura y escritura. Solo desde fragment y compute, nunca desde vertex.
@group(0) @binding(1) var<storage, read_write> acumulador : array<atomic<u32>>;
