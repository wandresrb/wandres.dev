const gltf = await new GLTFLoader().loadAsync( '/modelos/salon.glb' );
const lightmap = await new THREE.TextureLoader().loadAsync( '/bake/salon_lm.webp' );
lightmap.flipY = false;
lightmap.colorSpace = THREE.SRGBColorSpace;
lightmap.channel = 1;   // lee de uv1

gltf.scene.traverse( ( obj ) => {
  if ( ! obj.isMesh ) return;
  obj.material.lightMap = lightmap;
  obj.material.lightMapIntensity = 1.0;
  obj.material.needsUpdate = true;
} );
scene.add( gltf.scene );
