import WebGPU from 'three/addons/capabilities/WebGPU.js';

if ( WebGPU.isAvailable() ) {

  // camino completo

} else {

  document.body.appendChild( WebGPU.getErrorMessage() );

}
