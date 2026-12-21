import { Suspense } from 'react'

function Panel() {
  return (
    <>
      <Suspense fallback={<CabeceraEsqueleto />}>
        <Cabecera />
      </Suspense>
      <Suspense fallback={<ListaEsqueleto />}>
        <Lista />
      </Suspense>
    </>
  )
}
