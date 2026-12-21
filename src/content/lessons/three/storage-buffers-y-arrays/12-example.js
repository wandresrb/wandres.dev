// Solo lectura: permite al compilador optimizar y evita escrituras accidentales.
const tabla = attributeArray( 256, 'vec4' ).toReadOnly();

// Atomico: habilita operaciones atomicas sobre enteros.
const contador = attributeArray( 1, 'uint' ).toAtomic();

// PBO: solo relevante en el backend de WebGL.
const salida = instancedArray( total, 'vec4' ).setPBO( true );
