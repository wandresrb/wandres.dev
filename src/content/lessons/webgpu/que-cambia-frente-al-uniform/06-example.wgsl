struct Cabecera { n : u32 };
struct Bloque {
  cab   : Cabecera,     // uniform: ocupa 16 por el redondeo. storage: ocupa 4.
  datos : array<f32>,   // uniform: no vale, los runtime arrays son solo storage
};
