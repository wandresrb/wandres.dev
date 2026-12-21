const estado = reactivo({
  configuracion: { tema: 'oscuro' },
  motorFisico: marcarCrudo(new MotorFisico()),   // nunca envolver
});
