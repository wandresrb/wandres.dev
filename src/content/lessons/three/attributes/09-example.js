const atributo = geometry.attributes.aSemilla;
atributo.setUsage( THREE.DynamicDrawUsage );   // antes del primer dibujado

// Modificar solo un tramo
for ( let i = 100; i < 140; i ++ ) atributo.array[ i ] = Math.random();

atributo.clearUpdateRanges();
atributo.addUpdateRange( 100, 40 );    // desde el componente 100, 40 componentes
atributo.needsUpdate = true;
