// MAL: los dos materiales comparten programa.
function crearMaterial( modo ) {

  const material = new THREE.MeshStandardMaterial();

  material.onBeforeCompile = ( shader ) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
       ${ modo === 'sepia'
            ? 'diffuseColor.rgb = vec3( dot( diffuseColor.rgb, vec3( 0.393, 0.769, 0.189 ) ) );'
            : 'diffuseColor.rgb = 1.0 - diffuseColor.rgb;' }`
    );
  };

  return material;

}

const a = crearMaterial( 'sepia' );
const b = crearMaterial( 'invertido' );
