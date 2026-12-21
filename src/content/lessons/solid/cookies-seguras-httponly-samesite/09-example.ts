setCookie(evento, "__Host-sesion", valorSellado, {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",     // obligatorio para __Host-
  // sin domain: obligatorio para __Host-
});
