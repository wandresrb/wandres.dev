makeSafe() {
  const EPS = 0.000001;
  this.phi = clamp( this.phi, EPS, Math.PI - EPS );
  return this;
}
