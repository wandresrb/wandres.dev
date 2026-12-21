import * as THREE from 'three/webgpu';

// Marcar el objeto para que se le haga la consulta de oclusion.
esfera.occlusionTest = true;

// Consultar el resultado desde un nodo o desde el bucle.
const tapada = renderer.isOccluded( esfera );
