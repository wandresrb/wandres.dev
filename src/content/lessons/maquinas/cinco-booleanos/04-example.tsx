// Vigilancia manual: cada if cubre una correlacion a mano, y siempre falta uno.
if (cargando && !error) return <Spinner />
if (error && !cargando) return <ErrorBox onReintentar={pedir} />
if (exito && datos.length === 0) return <Vacio />
if (exito) return <Lista datos={datos} />
return null  // que estados caen aqui? nadie lo sabe con certeza
