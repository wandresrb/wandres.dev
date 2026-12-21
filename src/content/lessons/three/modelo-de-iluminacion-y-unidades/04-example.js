import * as THREE from 'three';

const bombilla = new THREE.PointLight( 0xfff4e6 );
bombilla.power = 800;         // lumenes, una bombilla LED de 9 W tipica
console.log( bombilla.intensity ); // 63.66..., es decir 800 / (4 * PI)

const foco = new THREE.SpotLight( 0xffffff );
foco.power = 800;
console.log( foco.intensity );     // 254.6..., es decir 800 / PI
