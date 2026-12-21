// Cambio inmediato, puede saltar en animaciones aceleradas
anim.playbackRate = 0.25;

// Cambio sincronizado, sin salto
anim.updatePlaybackRate(0.25);
await anim.ready;         // se cumple cuando el cambio ha entrado en vigor
anim.playbackRate;        // 0.25
