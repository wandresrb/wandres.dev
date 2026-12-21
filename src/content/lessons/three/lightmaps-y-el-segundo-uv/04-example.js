const lightmap = await new THREE.TextureLoader().loadAsync( '/bake/salon.webp' );

// Un lightmap es color de luz: va en espacio sRGB si se exporto asi.
lightmap.colorSpace = THREE.SRGBColorSpace;

// Los lightmaps NO se voltean: el horneador ya usa el origen abajo-izquierda
// igual que WebGL. Este es el ajuste que casi nadie recuerda.
lightmap.flipY = false;

salon.material.lightMap = lightmap;
salon.material.lightMapIntensity = 1.0;
salon.material.needsUpdate = true;
