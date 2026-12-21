anim.playbackRate = -1;
anim.play();
await anim.finished;      // se cumple cuando currentTime llega a 0
anim.playState;           // 'finished'
anim.currentTime;         // 0
