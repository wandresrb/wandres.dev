// Efecto vertigo: el sujeto a distancia `objetivo` conserva su tamaño en pantalla.
const constante = camaraDistancia * Math.tan( THREE.MathUtils.degToRad( camera.fov ) / 2 );

function ajustarFov( nuevoFov ) {
  camera.fov = nuevoFov;
  const nuevaDistancia = constante / Math.tan( THREE.MathUtils.degToRad( nuevoFov ) / 2 );
  camera.position.setLength( nuevaDistancia );   // suponiendo el objetivo en el origen
  camera.updateProjectionMatrix();
}
