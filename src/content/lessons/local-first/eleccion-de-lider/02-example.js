// Todas las pestanas ejecutan esto al arrancar. Sin excepciones.
function competirPorElLiderazgo(alSerLider, nombre = 'app-lider-v1') {
  let abdicar;
  const abdicacion = new Promise((resolver) => { abdicar = resolver; });

  const terminado = navigator.locks.request(nombre, { mode: 'exclusive' }, async () => {
    const desmontar = await alSerLider();  // arrancar todo lo que solo hace el lider
    await abdicacion;                      // aqui se retiene el bloqueo
    await desmontar();                     // salida ordenada si abdicamos
  });

  return { abdicar, terminado };
}
