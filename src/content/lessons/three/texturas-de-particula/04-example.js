const atlas = new THREE.TextureLoader().load('particulas.png');
atlas.colorSpace = THREE.SRGBColorSpace;
atlas.repeat.set(0.25, 0.25);   // rejilla de 4 por 4
atlas.offset.set(0.5, 0.25);    // celda columna 2, fila 1
