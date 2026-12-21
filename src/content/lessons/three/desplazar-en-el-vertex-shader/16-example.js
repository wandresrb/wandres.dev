// Opción A: apagarlo. Cuesta una llamada de dibujo por frame.
malla.frustumCulled = false;

// Opción B: ampliar el volumen con el desplazamiento máximo.
geometria.computeBoundingSphere();
geometria.boundingSphere.radius += DESPLAZAMIENTO_MAXIMO;
