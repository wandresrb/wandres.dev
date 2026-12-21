const esquema = esquemaRegistro.superRefine((datos, ctx) => {
  if (datos.password !== datos.confirmar) {
    ctx.addIssue({
      code: "custom",
      message: "Las contraseñas no coinciden",
      path: ["confirmar"], // el error aterriza bajo el campo confirmar
    });
  }
});
