// La configuracion tipica declara los dos servicios externos por separado
const config = {
  iceServers: [
    { urls: "stun:sondeo.ejemplo.com:3478" },
    {
      urls: ["turn:relevo.ejemplo.com:3478?transport=udp",
             "turns:relevo.ejemplo.com:5349?transport=tcp"],
      username: "efimero-1728",       // credencial de vida corta, nunca fija
      credential: "hmac-derivado"
    }
  ],
  iceTransportPolicy: "all"           // "relay" fuerza el ultimo escalon para probar
};
