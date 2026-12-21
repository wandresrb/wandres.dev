struct Opciones {
  // activo : bool,     // ERROR: bool no puede cruzar la frontera con el host
  activo : u32,         // asi se hace: 0 o 1
  intensidad : f32,
};
