// La API del cliente es una unica cadena que hay que analizar a mano
document.cookie = "tema=oscuro; Max-Age=31536000; Path=/; SameSite=Lax; Secure";

// Leer implica trocear: no hay estructura, solo texto
const cookies = Object.fromEntries(
  document.cookie.split("; ").map((par) => par.split("="))
);
cookies.tema; // "oscuro"
