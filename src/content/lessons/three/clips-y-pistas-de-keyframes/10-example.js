// Buscar por nombre en un array de clips o en un objeto animado.
const salto = THREE.AnimationClip.findByName( gltf.animations, 'Salto' );

// Quitar keyframes redundantes: los que estan en la recta entre sus vecinos.
// Reduce el tamano en memoria sin cambiar el resultado visible.
clip.optimize();

// Recortar los keyframes fuera del rango real de la animacion.
clip.trim();

// Comprobar que las pistas son coherentes: tiempos ascendentes,
// longitudes de arrays correctas, sin NaN.
console.log( clip.validate() );
