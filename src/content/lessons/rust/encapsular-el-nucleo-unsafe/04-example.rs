pub struct MalVec<T> {
    pub len: usize,   // FATAL: publico rompe la invariante desde codigo seguro
    ptr: NonNull<T>,  // cap y ptr privados no bastan si len es manipulable
    cap: usize,
}

// El usuario, sin escribir una sola linea de unsafe, provoca UB:
//   v.len = 9999;         // miente sobre cuantos elementos hay
//   let x = &v[5000];     // lee memoria sin inicializar -> comportamiento indefinido
