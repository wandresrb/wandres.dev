Node.prototype[ name + 'Assign' ] = function ( ...params ) {
  return this.isStackNode ? this.assign( params[ 0 ], nodeElement( ...params ) ) : this.assign( nodeElement( this, ...params ) );
};
