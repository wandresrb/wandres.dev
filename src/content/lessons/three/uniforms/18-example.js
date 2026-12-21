const grupo = new THREE.UniformsGroup();
grupo.setName( 'DatosEscena' );
grupo.add( new THREE.Uniform( new THREE.Vector3() ) );
grupo.add( new THREE.Uniform( 0 ) );

material.uniformsGroups = [ grupo ];
