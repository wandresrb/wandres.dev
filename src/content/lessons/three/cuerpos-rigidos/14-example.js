cuerpo.wakeUp();
console.log( cuerpo.isSleeping() );

// Un cuerpo que nunca debe dormirse.
const desc = RAPIER.RigidBodyDesc.dynamic().setCanSleep( false );
