for (const a of document.getAnimations()) {
  if (a instanceof CSSTransition) {
    console.log('transicion de', a.transitionProperty);
  } else if (a instanceof CSSAnimation) {
    console.log('animacion CSS', a.animationName);
  } else {
    console.log('animacion de JS', a.id || 'sin id');
  }
}
