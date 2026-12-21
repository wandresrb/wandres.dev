// bloquea a proposito al cambiar de identidad: nuevo id, nuevo Suspense, fallback limpio
<Suspense fallback={<Spinner />}>
  <Show keyed when={props.id}>
    {(id) => <PerfilDe id={id} />}
  </Show>
</Suspense>

// en SSR: espera al dato antes de enviar el HTML de esta derivacion
const critico = createAsync(() => getDatosCriticos(), { deferStream: true });
