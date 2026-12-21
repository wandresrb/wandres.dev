// presupuestos.config.js
export const excepciones = [
  {
    clave: 'entrada-panel',
    limite: 320 * 1024,          // temporal, por encima del normal
    motivo: 'Migracion del editor. La libreria antigua sale en la version 4.2.',
    responsable: 'equipo-editor',
    caduca: '2026-10-15',
    incidencia: 'PERF-284',
  },
];
