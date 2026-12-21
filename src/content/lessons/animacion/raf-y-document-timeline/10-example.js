const anim = new Animation(
  new KeyframeEffect(el, { opacity: [0, 1] }, { duration: 400 }),
  retrasada
);
anim.play();
