// Vertex
varying vec4 vDatos;
vDatos = vec4( uv, aSemilla, aRetardo );

// Fragment
vec2 uvRecuperada = vDatos.xy;
float semilla = vDatos.z;
float retardo = vDatos.w;
