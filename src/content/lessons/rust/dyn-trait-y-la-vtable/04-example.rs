// Disposicion conceptual de la vtable de (Circulo, Dibujar):
struct VTable {
    drop_in_place: fn(*mut ()),  // como destruir el valor concreto
    size: usize,                 // tamano en bytes del valor concreto
    align: usize,                // alineacion del valor concreto
    dibujar: fn(*const ()),      // puntero al metodo dibujar de Circulo
    // ...un puntero mas por cada metodo despachable del trait
}
