const varVel = gpu.addVariable( 'textureVelocidad', shaderVelocidad, texVel );
const varPos = gpu.addVariable( 'texturePosicion', shaderPosicion, texPos );

// Cada variable declara de que texturas lee. Casi siempre se incluye a si misma.
gpu.setVariableDependencies( varVel, [ varVel, varPos ] );
gpu.setVariableDependencies( varPos, [ varVel, varPos ] );

// Uniforms propios de cada shader.
varVel.material.uniforms.delta = { value: 0 };
varVel.material.uniforms.atractor = { value: new THREE.Vector3() };
varPos.material.uniforms.delta = { value: 0 };

// Bordes y filtrado: NearestFilter y ClampToEdge son lo correcto para datos.
varPos.wrapS = THREE.ClampToEdgeWrapping;
varPos.wrapT = THREE.ClampToEdgeWrapping;

const error = gpu.init();
if ( error !== null ) console.error( error );
