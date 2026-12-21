crossFadeFrom( fadeOutAction, duration, warp = false ) {
  fadeOutAction.fadeOut( duration );
  this.fadeIn( duration );
  if ( warp === true ) { /* ... */ }
  return this;
}
