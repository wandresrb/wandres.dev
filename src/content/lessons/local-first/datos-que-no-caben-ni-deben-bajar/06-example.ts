// La forma honesta de declarar la frontera: escrita, corta y comprobable.
export const capacidadesOffline = {
  documentosPropios: 'completo',      // lectura y escritura sin red
  historicoUltimoAno: 'solo lectura', // se replica, no se edita
  catalogoDeProveedor: 'no',          // licencia por consulta
  historiaClinica: 'no',              // auditoria de lectura obligatoria
} as const;
// Esta tabla es un requisito de producto: la lee soporte, la lee marketing,
// y cualquier cambio en ella es un cambio de contrato con el usuario.
