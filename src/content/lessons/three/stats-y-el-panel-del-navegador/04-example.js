import Stats from 'three/addons/libs/stats.module.js';

const stats = new Stats();
document.body.appendChild( stats.dom );

function animate() {

	stats.begin();

	actualizar();
	renderer.render( scene, camera );

	stats.end();

}

renderer.setAnimationLoop( animate );
