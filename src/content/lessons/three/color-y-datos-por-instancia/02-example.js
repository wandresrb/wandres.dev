const color = new THREE.Color();
malla.setColorAt( i, color.setHSL( i / N, 0.6, 0.55 ) );
malla.instanceColor.needsUpdate = true;
