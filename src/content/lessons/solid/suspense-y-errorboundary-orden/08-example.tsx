<For each={secciones()}>
  {(s) => (
    <ErrorBoundary fallback={<Caido id={s.id} />}>
      <Suspense fallback={<Esqueleto id={s.id} />}>
        <Widget fuente={s} />
      </Suspense>
    </ErrorBoundary>
  )}
</For>;
