const gltf = await loader.loadAsync( '/modelos/coche.glb' );
console.log( gltf.parser.json.extensionsUsed );
console.log( gltf.parser.json.extensionsRequired );
console.log( gltf.asset );   // { generator, version, copyright }
