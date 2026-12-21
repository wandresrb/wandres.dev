// Una funcion que sirve para los dos.
function drawCalls( renderer ) {

	const r = renderer.info.render;
	return r.drawCalls !== undefined ? r.drawCalls : r.calls;

}
