// Caso muy comun: el modelo tiene un unwrap unico y sin solapes,
// pensado para texturas, y sirve tal cual para el AO.
geometry.setAttribute( 'uv1', geometry.attributes.uv );
