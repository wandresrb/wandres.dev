// Paralelo: ambos createAsync corren bajo el MISMO Suspense
<Suspense fallback={<Cargando />}>
  <Perfil id={id} />   {/* getPerfil */}
  <Posts id={id} />    {/* getPosts, a la vez que getPerfil */}
</Suspense>
