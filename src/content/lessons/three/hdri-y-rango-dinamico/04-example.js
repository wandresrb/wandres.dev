// Iluminacion: HDR pequeno.
const hdr = await new HDRLoader().loadAsync( '/env/estudio_1k.hdr' );
hdr.mapping = THREE.EquirectangularReflectionMapping;

const pmrem = new THREE.PMREMGenerator( renderer );
scene.environment = pmrem.fromEquirectangular( hdr ).texture;
hdr.dispose();
pmrem.dispose();

// Fondo: LDR grande, y en espacio sRGB porque esto SI es color de pantalla.
const fondo = await new THREE.TextureLoader().loadAsync( '/env/estudio_4k.webp' );
fondo.mapping = THREE.EquirectangularReflectionMapping;
fondo.colorSpace = THREE.SRGBColorSpace;
scene.background = fondo;
