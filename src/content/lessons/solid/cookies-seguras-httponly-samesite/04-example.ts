setCookie(evento, "token", valorFirmado, {
  httpOnly: true,   // invisible a document.cookie: el XSS no puede robarla
  secure: true,     // el navegador solo la envia por HTTPS
  sameSite: "lax",  // no viaja en peticiones cross-site peligrosas: frena CSRF
  path: "/",        // alcance: toda la app
  maxAge: 60 * 60 * 24 * 7, // vida en segundos; sin esto seria de sesion
});
