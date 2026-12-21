class ErrorValidacion extends Error {}

const resultado = catchError(
  () => validarYcalcular(datos()),
  (err) => {
    if (!(err instanceof ErrorValidacion)) throw err; // lo inesperado, hacia arriba
    setAvisos((a) => [...a, err.message]);            // lo esperado, manejado aqui
  },
);
