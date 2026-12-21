float opUnion( float a, float b )        { return min( a, b ); }
float opInterseccion( float a, float b ) { return max( a, b ); }
float opResta( float a, float b )        { return max( a, -b ); }
