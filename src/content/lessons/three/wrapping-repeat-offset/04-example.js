updateMatrix() {
  this.matrix.setUvTransform(
    this.offset.x, this.offset.y,
    this.repeat.x, this.repeat.y,
    this.rotation,
    this.center.x, this.center.y
  );
}
