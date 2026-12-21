// Lectura gruesa y fina del mismo snapshot conviviendo sin conflicto
const enCarga = state.matches("cargando");                   // padre: true en pidiendo y validando
const validando = state.matches({ cargando: "validando" });  // hijo concreto

return (
  <div aria-busy={enCarga}>
    {validando ? <p>Verificando resultados...</p> : null}
    {enCarga ? <BarraProgreso /> : null}
  </div>
);
