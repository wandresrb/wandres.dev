// Si el glTF trae TEXCOORD_1, GLTFLoader lo pone en uv1 automaticamente.
malla.geometry.attributes.uv1;   // BufferAttribute o undefined

// Si tu geometria solo tiene un juego de UVs y quieres usarlas
// tambien para el lightmap (valido SOLO si no tienen solapes):
malla.geometry.setAttribute( 'uv1', malla.geometry.attributes.uv );
