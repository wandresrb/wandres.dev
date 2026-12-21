const datos = new Float64Array(1_000_000);
// ... rellenar datos ...
trabajador.postMessage({ tipo: 'procesar', datos }, [datos.buffer]);
console.log(datos.length);   // 0 — el buffer ya no es nuestro
