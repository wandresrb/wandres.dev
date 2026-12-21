// Fuerza: persistente entre pasos hasta que la reinicies. Afecta a la aceleracion.
cuerpo.addForce( { x: 0, y: 20, z: 0 }, true );
cuerpo.resetForces( true );

// Impulso: instantaneo, de una vez. Afecta a la velocidad.
cuerpo.applyImpulse( { x: 0, y: 5, z: 0 }, true );
cuerpo.applyImpulseAtPoint( { x: 0, y: 5, z: 0 }, { x: 1, y: 0, z: 0 }, true );

// Velocidad directa: util para control de personaje.
cuerpo.setLinvel( { x: 3, y: cuerpo.linvel().y, z: 0 }, true );

// Torque e impulso de torque, sus equivalentes angulares.
cuerpo.addTorque( { x: 0, y: 2, z: 0 }, true );
cuerpo.applyTorqueImpulse( { x: 0, y: 1, z: 0 }, true );
