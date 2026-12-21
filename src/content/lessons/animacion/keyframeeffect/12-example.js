setTimeout(() => {
  const actual = getComputedStyle(el).transform;
  anim.effect.setKeyframes({ transform: [actual, 'translateX(600px)'] });
  anim.currentTime = 0;
}, 500);
