const panelDC = stats.addPanel( new Stats.Panel( 'DC', '#ff8', '#221' ) );

function animate() {

	stats.begin();
	renderer.render( scene, camera );
	panelDC.update( renderer.info.render.calls, 500 );
	stats.end();

}
