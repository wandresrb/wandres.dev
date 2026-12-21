export const mixElement        = ( t, e1, e2 )    => mix( e1, e2, t );
export const smoothstepElement = ( x, low, high ) => smoothstep( low, high, x );
export const stepElement       = ( x, edge )      => step( edge, x );

addMethodChaining( 'mix', mixElement );
addMethodChaining( 'smoothstep', smoothstepElement );
addMethodChaining( 'step', stepElement );
