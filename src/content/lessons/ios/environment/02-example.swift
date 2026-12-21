// tedioso: B y C no usan el modelo, solo lo reenvían
VistaA(modelo: modelo)
  → VistaB(modelo: modelo)
    → VistaC(modelo: modelo)
      → VistaD(modelo: modelo)   // la única que lo usa
