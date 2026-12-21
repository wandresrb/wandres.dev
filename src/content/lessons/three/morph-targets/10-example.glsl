// morphtarget_pars_vertex.glsl.js, en esencia
uniform sampler2DArray morphTargetsTexture;
uniform ivec2 morphTargetsTextureSize;

vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
  int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
  int y = texelIndex / morphTargetsTextureSize.x;
  int x = texelIndex - y * morphTargetsTextureSize.x;
  return texelFetch( morphTargetsTexture, ivec3( x, y, morphTargetIndex ), 0 );
}
