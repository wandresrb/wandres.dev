bind( skeleton, bindMatrix ) {
  this.skeleton = skeleton;
  if ( bindMatrix === undefined ) {
    this.updateMatrixWorld( true );
    this.skeleton.calculateInverses();
    bindMatrix = this.matrixWorld;
  }
  this.bindMatrix.copy( bindMatrix );
  this.bindMatrixInverse.copy( bindMatrix ).invert();
}
