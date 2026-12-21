const alturas = await new THREE.TextureLoader().loadAsync( '/texturas/alturas.png' );

alturas.colorSpace = THREE.NoColorSpace;          // es un valor, no un color
alturas.generateMipmaps = false;                  // nunca se van a usar
alturas.minFilter = THREE.LinearFilter;           // sin mipmaps, minFilter no puede pedirlos
alturas.magFilter = THREE.LinearFilter;
alturas.wrapS = THREE.ClampToEdgeWrapping;        // sin repeticion: el borde no debe envolver
alturas.wrapT = THREE.ClampToEdgeWrapping;
