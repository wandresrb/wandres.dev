// En el servidor: el dato llega con la peticion y decide el marcado inicial.
const tema = leerCookie(peticion, 'tema') ?? 'claro'
// En el cliente: escribir la cookie ademas del store mantiene ambas mitades de acuerdo.
document.cookie = `tema=${nuevo}; path=/; max-age=31536000; samesite=lax`
