import { OutlinePass } from 'three/addons/postprocessing/OutlinePass.js';

const contorno = new OutlinePass(
  new THREE.Vector2( innerWidth, innerHeight ),   // resolution primero
  escena,
  camara,
  [ objetoSeleccionado ]
);

contorno.edgeStrength     = 3.0;
contorno.edgeGlow         = 0.0;
contorno.edgeThickness    = 1.0;
contorno.pulsePeriod      = 0;
contorno.visibleEdgeColor.set( 0xffffff );
contorno.hiddenEdgeColor.set( 0x190a05 );
contorno.downSampleRatio  = 2;
