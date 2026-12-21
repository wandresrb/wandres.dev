// uv en [0,1], aspecto = ancho / alto
vec2 p = ( uv - 0.5 ) * vec2( aspecto, 1.0 ) * 2.0;

float fovTan = tan( radians( fovGrados ) * 0.5 );

vec3 ro = camaraPos;
vec3 rd = normalize( camaraBase * vec3( p * fovTan, -1.0 ) );
