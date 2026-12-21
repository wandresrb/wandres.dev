function contexto( renderer ) {

	const info = renderer.info;

	return {
		fecha: new Date().toISOString(),
		agente: navigator.userAgent,
		dpr: window.devicePixelRatio,
		resolucion: [ renderer.domElement.width, renderer.domElement.height ],
		drawCalls: info.render.drawCalls ?? info.render.calls,
		triangulos: info.render.triangles,
		geometrias: info.memory.geometries,
		texturas: info.memory.textures
	};

}
