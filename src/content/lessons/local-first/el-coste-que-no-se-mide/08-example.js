// La variacion natural ya existe: solo hay que agruparla
const porDistancia = agrupar(sesiones, (s) => s.regionDelUsuario);
const conducta = (grupo) => ({
  interaccionesPorMinuto: media(grupo, 'interacciones'),
  tasaDeDeshacer: media(grupo, 'deshacer'),
  abandonoEnEspera: media(grupo, 'abandonos'),
});
