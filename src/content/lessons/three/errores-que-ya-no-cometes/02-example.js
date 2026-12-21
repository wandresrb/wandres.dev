const albedo = new THREE.TextureLoader().load('/tex/albedo.jpg');
albedo.colorSpace = THREE.SRGBColorSpace;      // color: SI

const rugosidad = new THREE.TextureLoader().load('/tex/rough.jpg');
// rugosidad.colorSpace se queda en NoColorSpace: son datos, NO tocar
