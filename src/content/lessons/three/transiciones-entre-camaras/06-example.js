// Interpolacion lineal del angulo: la sensacion acelera al final.
camara.fov = THREE.MathUtils.lerp( 50, 25, k );

// Interpolacion del aumento: perceptualmente uniforme.
const tan0 = Math.tan( THREE.MathUtils.degToRad( 50 ) / 2 );
const tan1 = Math.tan( THREE.MathUtils.degToRad( 25 ) / 2 );
const tan = THREE.MathUtils.lerp( tan0, tan1, k );

camara.fov = THREE.MathUtils.radToDeg( 2 * Math.atan( tan ) );
camara.updateProjectionMatrix();
