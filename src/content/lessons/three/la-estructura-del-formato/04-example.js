const gltf = await new GLTFLoader().loadAsync( '/modelos/silla.glb' );

let primitivas = 0, triangulos = 0;
gltf.scene.traverse( ( o ) => {
  if ( ! o.isMesh ) return;
  primitivas ++;
  const g = o.geometry;
  triangulos += ( g.index ? g.index.count : g.attributes.position.count ) / 3;
} );
console.log( `${primitivas} primitivas, ${triangulos} triangulos` );
