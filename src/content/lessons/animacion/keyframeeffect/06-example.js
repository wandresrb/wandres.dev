const original = new KeyframeEffect(null, { opacity: [0, 1] }, { duration: 400 });

for (const el of document.querySelectorAll('.item')) {
  const copia = new KeyframeEffect(original);
  copia.target = el;
  new Animation(copia, document.timeline).play();
}
