vec3 refractado = refract( I, N, 1.0 / 1.52 );     // aire a vidrio
float hayRefraccion = step( 1e-6, dot( refractado, refractado ) );
vec3 direccion = mix( reflect( I, N ), refractado, hayRefraccion );
