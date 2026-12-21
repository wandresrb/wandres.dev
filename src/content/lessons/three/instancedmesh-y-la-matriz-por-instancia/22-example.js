malla.geometry.dispose();
malla.material.dispose();
malla.dispose();
malla.removeFromParent();

console.log( renderer.info.memory.geometries );   // tiene que volver a su valor previo
