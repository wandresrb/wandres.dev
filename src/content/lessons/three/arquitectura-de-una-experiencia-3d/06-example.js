const gltf = await loader.loadAsync('/modelos/escena.glb');
reg.anotar(gltf.scene, () => liberarSubarbol(gltf.scene));
scene.add(gltf.scene);
