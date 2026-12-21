// morphtarget_vertex.glsl.js
transformed *= morphTargetBaseInfluence;

for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
  if ( morphTargetInfluences[ i ] != 0.0 ) {
    transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
  }
}
