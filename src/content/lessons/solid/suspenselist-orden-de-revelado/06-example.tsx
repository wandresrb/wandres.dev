// Solo un indicador a la vez, el del próximo en aparecer.
<SuspenseList revealOrder="forwards" tail="collapsed">
  {items.map((it) => (
    <Suspense fallback={<FilaEsqueleto />}>
      <Fila datos={it} />
    </Suspense>
  ))}
</SuspenseList>;
