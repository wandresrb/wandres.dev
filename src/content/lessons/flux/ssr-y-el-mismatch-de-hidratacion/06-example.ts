const tema = useSyncExternalStore(
  suscribirse,
  () => almacenLocal.leerTema(),   // cliente: puede consultar el navegador
  () => 'claro',                   // servidor e hidratacion: valor conocido por ambos
)
