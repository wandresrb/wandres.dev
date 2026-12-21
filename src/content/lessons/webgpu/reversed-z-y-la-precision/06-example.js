// Proyeccion en perspectiva, reversed-Z, plano lejano infinito.
// Espacio de vista diestro: la camara mira hacia -Z.
// Devuelve column-major, listo para subir a un uniform de mat4x4f.
function perspectivaReversedInfinita(fovY, aspecto, cerca) {
  const t = 1 / Math.tan(fovY / 2);
  return new Float32Array([
    t / aspecto, 0, 0,  0,   // columna 0
    0,           t, 0,  0,   // columna 1
    0,           0, 0, -1,   // columna 2
    0,           0, cerca, 0 // columna 3
  ]);
}

// Comprobacion: z_clip = cerca, w_clip = -z_vista = d.
// z_ndc = cerca / d. Vale 1 en el plano cercano y tiende a 0 en el infinito.
