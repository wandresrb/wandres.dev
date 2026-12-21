mat4 getBoneMatrix( const in float i ) {
  int size = textureSize( boneTexture, 0 ).x;
  int j = int( i ) * 4;
  ...
}
