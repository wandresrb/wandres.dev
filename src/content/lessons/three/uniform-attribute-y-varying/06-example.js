// Se ejecuta una vez por frame.
const uLatido = uniform( 0 ).onRenderUpdate( ( frame ) => Math.sin( frame.time * 3 ) * 0.5 + 0.5 );

// Se ejecuta una vez por objeto que use este material.
const uAltura = uniform( 0 ).onObjectUpdate( ( { object } ) => object.position.y );
