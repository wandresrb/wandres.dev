// Lo que hace crossFadeFrom con warp = true:
const startEndRatio = fadeOutDuration / fadeInDuration;
const endStartRatio = fadeInDuration / fadeOutDuration;
fadeOutAction.warp( 1.0, startEndRatio, duration );
this.warp( endStartRatio, 1.0, duration );
