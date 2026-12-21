setEffectiveWeight( weight ) {
  this.weight = weight;
  this._effectiveWeight = this.enabled ? weight : 0;
  return this.stopFading();
}
