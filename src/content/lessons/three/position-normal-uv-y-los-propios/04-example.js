const n = geometria.attributes.position.count;
const colores = new Float32Array( n * 3 );
const c = new THREE.Color();

for ( let i = 0; i < n; i ++ ) {
  c.setHSL( i / n, 0.7, 0.55 );      // Color trabaja ya en el espacio lineal
  c.toArray( colores, i * 3 );
}

geometria.setAttribute( 'color', new THREE.BufferAttribute( colores, 3 ) );
material.vertexColors = true;         // sin esto, el atributo se ignora
