// Morph correctivo conducido por el angulo del codo
const anguloCodo = antebrazo.rotation.x;
const indice = mesh.morphTargetDictionary[ 'codo_flexionado' ];
mesh.morphTargetInfluences[ indice ] = THREE.MathUtils.clamp(
  anguloCodo / ( Math.PI / 2 ), 0, 1
);
