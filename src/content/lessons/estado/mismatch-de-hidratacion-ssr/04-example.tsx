// SOLUCION 1: cookie que el servidor SI puede leer.
const oscuro = leerCookie(peticion, 'tema') === 'oscuro' // funciona en servidor
return <html data-tema={oscuro ? 'oscuro' : 'claro'}>{ninos}</html>
