const GRUPO_JUGADOR   = 0x0001;
const GRUPO_ENEMIGO   = 0x0002;
const GRUPO_ESCENARIO = 0x0004;

// El jugador pertenece a JUGADOR e interactua con ENEMIGO y ESCENARIO.
const filtroJugador = ( GRUPO_JUGADOR << 16 ) | ( GRUPO_ENEMIGO | GRUPO_ESCENARIO );

const col = RAPIER.ColliderDesc.capsule( 0.5, 0.3 ).setCollisionGroups( filtroJugador );
