// El servidor lee lo que la peticion le cuenta, nada mas
const idioma = peticion.headers.get('accept-language')?.split(',')[0]
const tema = leerCookie(peticion, 'tema') ?? 'claro'
const ancho = null // no existe: ninguna cabecera lo transporta
