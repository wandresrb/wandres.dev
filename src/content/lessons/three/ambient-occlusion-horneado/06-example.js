const orm = await new THREE.TextureLoader().loadAsync( '/modelo/orm.webp' );
// ORM es dato, no color: NO lleva sRGB.
orm.colorSpace = THREE.NoColorSpace;

material.aoMap = orm;          // usa el canal R
material.roughnessMap = orm;   // usa el canal G
material.metalnessMap = orm;   // usa el canal B
