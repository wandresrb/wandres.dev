async setAnimationLoop( callback ) {

  if ( this._initialized === false ) await this.init();

  this._animation.setAnimationLoop( callback );

}
