// Si tu aplicacion hace otras cosas con workers, baja el limite.
draco.setWorkerLimit( 2 );

// Forzar el decodificador de JavaScript en vez del WASM
// solo tiene sentido para depurar: es varias veces mas lento.
draco.setDecoderConfig( { type: 'js' } );
