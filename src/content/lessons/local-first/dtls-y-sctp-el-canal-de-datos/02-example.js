// Los tres saludos son secuenciales y sus latencias se suman
// 1. conectividad: probar parejas hasta que una responde   -> variable, cola larga
// 2. cifrado: saludo sobre datagramas con reintentos       -> una o dos idas y vueltas
// 3. transporte: apertura del canal fiable por encima      -> otra ida y vuelta

// Y solo despues de los tres se puede enviar el primer byte util.
pc.addEventListener("connectionstatechange", () => {
  console.log(pc.connectionState); // connecting -> connected
});
