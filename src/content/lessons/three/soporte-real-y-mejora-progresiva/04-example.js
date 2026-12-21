import * as THREE from 'three/webgpu';

async function arrancar() {

  const renderer = new THREE.WebGPURenderer( { antialias: true } );

  try {
    await renderer.init();
  } catch ( e ) {
    mostrarAvisoSinAceleracion();
    return;
  }

  const esWebGPU = renderer.backend.constructor.name === 'WebGPUBackend';
  const movil = matchMedia( '(pointer: coarse)' ).matches;

  let nivel;
  if ( esWebGPU && ! movil ) nivel = 'alto';
  else if ( esWebGPU ) nivel = 'medio';
  else nivel = 'base';

  const config = {
    base:  { particulas: 6000,   gpu: false, sombras: false, ratio: 1 },
    medio: { particulas: 40000,  gpu: true,  sombras: true,  ratio: 1.5 },
    alto:  { particulas: 250000, gpu: true,  sombras: true,  ratio: 2 }
  }[ nivel ];

  renderer.setPixelRatio( Math.min( devicePixelRatio, config.ratio ) );
  renderer.shadowMap.enabled = config.sombras;

  montarEscena( renderer, config );

}

arrancar();
