<Suspense fallback={<p>Cargando perfil…</p>}>
  {/* dentro de aqui, usuario() es un Usuario, nunca undefined */}
  <h1>{usuario().nombre}</h1>
  <p>{usuario().bio}</p>
</Suspense>
