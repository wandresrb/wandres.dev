const CAPA_INTERACTIVA = 1;

// Los objetos con los que se puede interactuar se apuntan a la capa 1.
boton.layers.enable( CAPA_INTERACTIVA );
palanca.layers.enable( CAPA_INTERACTIVA );

// El raycaster solo mira esa capa.
raycaster.layers.set( CAPA_INTERACTIVA );
