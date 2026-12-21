const renderer = new THREE.WebGLRenderer({ antialias: true });

const material = new THREE.MeshStandardMaterial({
  map: texturaHoja,
  alphaTest: 0.5,
  alphaToCoverage: true,   // suaviza el borde del recorte con las muestras MSAA
});
