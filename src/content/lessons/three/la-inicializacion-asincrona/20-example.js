async computeAsync( computeNodes, dispatchSize = null ) {
  if ( this._initialized === false ) await this.init();
  this.compute( computeNodes, dispatchSize );
}
