// WGSL
fn iluminar( n: vec3f, l: vec3f ) -> vec3f {
  let d = max( dot( n, l ), 0.0 );
  return vec3f( d );
}
