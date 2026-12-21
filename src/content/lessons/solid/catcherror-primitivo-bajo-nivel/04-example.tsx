catchError(
  () => {
    createEffect(() => {
      if (temperatura() > 100) throw new Error("sobrecalentamiento"); // tick futuro
    });
  },
  (err) => registrar(err), // atrapa el throw del efecto, no solo el del cuerpo
);
