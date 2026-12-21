const anim = el.animate({ opacity: [0, 1] }, { duration: 600, id: 'entrada' });

anim.effect;                  // el KeyframeEffect
anim.effect.target;           // el elemento
anim.effect.pseudoElement;    // null, o '::before'
anim.effect.getKeyframes();   // los keyframes normalizados y con offsets resueltos
anim.effect.getComputedTiming();
anim.timeline;                // la DocumentTimeline
anim.id;                      // 'entrada'
anim.playState;               // 'running'
