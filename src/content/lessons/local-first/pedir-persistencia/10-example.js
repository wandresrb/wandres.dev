// En los ajustes: estado legible, no jerga de plataforma
const protegido = await navigator.storage.persisted();
render({
  titulo: protegido ? "Tus datos estan protegidos" : "Tus datos podrian borrarse",
  detalle: protegido
    ? "El navegador no los eliminara para liberar espacio."
    : "Si tu dispositivo se queda sin espacio, el navegador puede borrarlos.",
  accion: protegido ? null : "Instalar la aplicacion para protegerlos",
});
