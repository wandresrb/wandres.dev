type Direccion = symbol

type Mensaje =
  | { readonly tipo: 'incrementar' }
  | { readonly tipo: 'leer'; readonly responder: Direccion }
  | { readonly tipo: 'valor'; readonly valor: number }

type Efecto = {
  readonly envios: ReadonlyArray<readonly [Direccion, Mensaje]>
  readonly creados: ReadonlyArray<Comportamiento>
  readonly siguiente: Comportamiento
}

type Comportamiento = (mensaje: Mensaje, yo: Direccion) => Efecto
