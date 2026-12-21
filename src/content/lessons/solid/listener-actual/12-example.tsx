createEffect(() => {
  const q = consulta();                    // dependencia real: reactiva a q
  const t = untrack(() => tema());         // se lee, pero NO suscribe a tema
  registrar(q, t);                         // corre al cambiar q, jamas al cambiar tema
});
