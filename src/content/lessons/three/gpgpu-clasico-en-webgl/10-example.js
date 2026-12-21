const geometria = new THREE.BufferGeometry();
const totales = LADO * LADO;
const posicionesDummy = new Float32Array( totales * 3 );
const referencias = new Float32Array( totales * 2 );

for ( let i = 0; i < totales; i ++ ) {

	referencias[ i * 2 + 0 ] = ( i % LADO ) / LADO;
	referencias[ i * 2 + 1 ] = Math.floor( i / LADO ) / LADO;

}

geometria.setAttribute( 'position', new THREE.BufferAttribute( posicionesDummy, 3 ) );
geometria.setAttribute( 'referencia', new THREE.BufferAttribute( referencias, 2 ) );

const material = new THREE.ShaderMaterial( {
	uniforms: {
		texturePosicion: { value: null },
		tamano: { value: 2 }
	},
	vertexShader: /* glsl */`
		uniform sampler2D texturePosicion;
		uniform float tamano;
		attribute vec2 referencia;

		void main() {

			vec3 pos = texture2D( texturePosicion, referencia ).xyz;
			vec4 mv = modelViewMatrix * vec4( pos, 1.0 );

			gl_PointSize = tamano * ( 300.0 / - mv.z );
			gl_Position = projectionMatrix * mv;

		}
	`,
	fragmentShader: /* glsl */`
		void main() {

			vec2 c = gl_PointCoord - 0.5;
			if ( dot( c, c ) > 0.25 ) discard;
			gl_FragColor = vec4( 0.6, 0.8, 1.0, 1.0 );

		}
	`
} );

const puntos = new THREE.Points( geometria, material );
puntos.frustumCulled = false;
scene.add( puntos );
