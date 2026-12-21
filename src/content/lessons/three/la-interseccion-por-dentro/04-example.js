const marcador = new THREE.Mesh( geoMarcador, matMarcador );
grupo.add( marcador );

// Convertir de mundo a local del padre.
marcador.position.copy( grupo.worldToLocal( hit.point.clone() ) );
