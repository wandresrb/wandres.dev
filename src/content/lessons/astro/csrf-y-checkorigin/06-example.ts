context.cookies.set('sesion', valor, {
  httpOnly: true,   // invisible al JavaScript: mitiga el robo por XSS
  secure: true,     // solo por HTTPS
  sameSite: 'lax',  // no viaja en mutaciones cross-site
  path: '/',
});
