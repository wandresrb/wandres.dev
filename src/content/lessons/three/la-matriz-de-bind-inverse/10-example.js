if ( this.bindMode === AttachedBindMode ) {
  this.bindMatrixInverse.copy( this.matrixWorld ).invert();
} else if ( this.bindMode === DetachedBindMode ) {
  this.bindMatrixInverse.copy( this.bindMatrix ).invert();
}
