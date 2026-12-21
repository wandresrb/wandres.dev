// Por defecto: 64 invocaciones por workgroup en X.
const k1 = miKernel().compute( total );

// Explicito, unidimensional.
const k2 = miKernel().compute( total, [ 128 ] );

// Bidimensional: util cuando el problema es una rejilla.
const k3 = miKernel().compute( total, [ 8, 8 ] );
