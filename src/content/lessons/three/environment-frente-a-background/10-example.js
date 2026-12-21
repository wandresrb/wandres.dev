import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

async function montarEntorno( renderer, scene ) {
  const pmrem = new THREE.PMREMGenerator( renderer );
  pmrem.compileEquirectangularShader();

  // 1. Iluminacion: HDR de 1K, ~4 MB. Se descarta tras generar el PMREM.
  const hdr = await new HDRLoader().loadAsync( '/env/loft_1k.hdr' );
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const envTarget = pmrem.fromEquirectangular( hdr );
  scene.environment = envTarget.texture;
  hdr.dispose();
  pmrem.dispose();

  // 2. Fondo: WebP de 4K en sRGB, ~600 KB. Se ve pero no ilumina.
  const fondo = await new THREE.TextureLoader().loadAsync( '/env/loft_4k.webp' );
  fondo.mapping = THREE.EquirectangularReflectionMapping;
  fondo.colorSpace = THREE.SRGBColorSpace;
  scene.background = fondo;

  // 3. Ajuste artistico, sin tocar ningun material.
  scene.environmentIntensity = 1.0;
  scene.backgroundIntensity = 0.9;
  scene.backgroundBlurriness = 0.25;
  scene.environmentRotation.y = 0.6;
  scene.backgroundRotation.copy( scene.environmentRotation );

  // Devuelve el target para poder liberarlo al cambiar de entorno.
  return envTarget;
}
