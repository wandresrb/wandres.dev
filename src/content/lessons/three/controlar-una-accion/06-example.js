// Implementacion real de setEffectiveTimeScale:
setEffectiveTimeScale( timeScale ) {
  this.timeScale = timeScale;
  this._effectiveTimeScale = this.paused ? 0 : timeScale;
  return this.stopWarping();
}
