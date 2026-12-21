<SuspenseList revealOrder="forwards">
  <ProfileHeader />
  <SuspenseList revealOrder="together">
    <Suspense fallback={<Tarjeta />}><Foto /></Suspense>
    <Suspense fallback={<Tarjeta />}><Bio /></Suspense>
  </SuspenseList>
  <SuspenseList revealOrder="forwards" tail="collapsed">
    {posts.map((p) => (
      <Suspense fallback={<FilaEsqueleto />}><Post datos={p} /></Suspense>
    ))}
  </SuspenseList>
</SuspenseList>;
