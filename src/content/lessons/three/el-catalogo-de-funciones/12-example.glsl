// Mal: si dot(N, H) es negativo, NaN
float especular = pow( dot( N, H ), 48.0 );

// Bien
float especular = pow( max( dot( N, H ), 0.0 ), 48.0 );
