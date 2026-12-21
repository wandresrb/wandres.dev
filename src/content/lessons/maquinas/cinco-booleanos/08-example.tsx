// Con la union discriminada, el render es exhaustivo y sin vigilancia.
switch (estado.status) {
  case 'inactivo': return <Boton onClick={pedir}>Cargar</Boton>
  case 'cargando': return <Spinner />
  case 'error':    return <ErrorBox mensaje={estado.mensaje} onReintentar={pedir} />
  case 'exito':    return <Lista datos={estado.datos} />
}
