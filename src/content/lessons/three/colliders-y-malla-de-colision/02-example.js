// Primitivas: coste constante, deteccion analitica.
RAPIER.ColliderDesc.ball( radio );
RAPIER.ColliderDesc.cuboid( hx, hy, hz );                 // SEMIextensiones
RAPIER.ColliderDesc.capsule( mediaAltura, radio );
RAPIER.ColliderDesc.cylinder( mediaAltura, radio );
RAPIER.ColliderDesc.cone( mediaAltura, radio );
RAPIER.ColliderDesc.roundCuboid( hx, hy, hz, borde );

// Compuestas y de malla.
RAPIER.ColliderDesc.convexHull( vertices );               // Float32Array plano
RAPIER.ColliderDesc.trimesh( vertices, indices );
RAPIER.ColliderDesc.heightfield( nfilas, ncols, alturas, escala );
