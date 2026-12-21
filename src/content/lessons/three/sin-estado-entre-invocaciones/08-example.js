const puedeFloat = renderer.extensions.has( 'EXT_color_buffer_float' );
const tipo = puedeFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
