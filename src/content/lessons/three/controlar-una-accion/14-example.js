setDuration( duration ) {
  this.timeScale = this._clip.duration / duration;
  return this.stopWarping();
}
