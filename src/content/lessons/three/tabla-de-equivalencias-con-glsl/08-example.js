let c = materialColor;
if ( config.tinte ) c = mix( c, color( config.tinte ), 0.3 );
if ( config.franjas ) c = c.mul( uv().y.mul( 80 ).sin().mul( 0.1 ).add( 0.9 ) );
material.colorNode = c;
