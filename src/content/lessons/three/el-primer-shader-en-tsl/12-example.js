import GUI from 'three/addons/libs/lil-gui.module.min.js';

const gui = new GUI();
gui.add( uAmplitud, 'value', 0, 0.5, 0.001 ).name( 'Amplitud' );
