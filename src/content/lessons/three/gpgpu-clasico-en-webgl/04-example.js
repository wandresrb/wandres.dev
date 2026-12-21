const shaderVelocidad = /* glsl */`
	uniform float delta;
	uniform vec3 atractor;

	void main() {

		vec2 uv = gl_FragCoord.xy / resolution.xy;

		vec3 pos = texture2D( texturePosicion, uv ).xyz;
		vec3 vel = texture2D( textureVelocidad, uv ).xyz;

		vec3 haciaCentro = atractor - pos;
		float d = max( length( haciaCentro ), 0.5 );

		vel += normalize( haciaCentro ) * ( 2.0 / ( d * d ) ) * delta;
		vel *= 0.985;

		gl_FragColor = vec4( vel, 1.0 );

	}
`;

const shaderPosicion = /* glsl */`
	uniform float delta;

	void main() {

		vec2 uv = gl_FragCoord.xy / resolution.xy;

		vec4 pos = texture2D( texturePosicion, uv );
		vec3 vel = texture2D( textureVelocidad, uv ).xyz;

		gl_FragColor = vec4( pos.xyz + vel * delta, pos.w );

	}
`;
