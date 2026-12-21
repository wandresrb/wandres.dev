Node.prototype[ name ] = function ( ...params ) {
  return this.isStackNode ? this.addToStack( nodeElement( ...params ) ) : nodeElement( this, ...params );
};
