// Lo esencial que atraviesa la senalizacion, agrupado por funcion
const oferta = {
  tipo: "offer",
  // 1. Que se va a transportar y con que parametros
  medios: ["application/webrtc-datachannel"],
  // 2. Credenciales del procedimiento de conectividad
  iceUfrag: "F7gI", icePwd: "x9Kd2LmQpRs7vWzB4nY6cT",
  // 3. Huella del certificado que se usara para cifrar
  fingerprint: "sha-256 4A:2C:...:9F",
  // 4. Direcciones candidatas, que pueden ir goteando despues
  candidatos: []
};
