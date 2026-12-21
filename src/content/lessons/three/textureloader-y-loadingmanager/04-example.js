const [ladrillo, normal, rugosidad] = await Promise.all([
  loader.loadAsync('/texturas/ladrillo_color.jpg'),
  loader.loadAsync('/texturas/ladrillo_normal.jpg'),
  loader.loadAsync('/texturas/ladrillo_rough.jpg')
]);

ladrillo.colorSpace = THREE.SRGBColorSpace;   // solo la de color

const material = new THREE.MeshStandardMaterial({
  map: ladrillo,
  normalMap: normal,
  roughnessMap: rugosidad
});
