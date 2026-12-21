// Efecto de presentacion: si nadie mira, perderlo es correcto
postSideEffect(PagoEfecto.MostrarRecibo(id))

// Trabajo de dominio: debe sobrevivir al proceso, luego no es un efecto de UI
sincronizaciones.encolar(TareaSincronizar(pedidoId = id))
