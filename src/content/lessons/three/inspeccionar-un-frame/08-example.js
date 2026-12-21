const gui = renderer.inspector.createParameters( 'Simulacion' );

gui.add( gravedad, 'value', - 0.02, 0, 0.0001 ).name( 'gravedad' );
gui.add( rebote, 'value', 0.1, 1, 0.01 ).name( 'rebote' );
