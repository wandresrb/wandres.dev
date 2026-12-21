import { use, Suspense } from 'react';

function Perfil({ userPromise }: { userPromise: Promise<User> }) {
  const user = use(userPromise); // suspende hasta resolver
  return <h1>{user.nombre}</h1>;
}

// el padre pasa la promesa y delega la espera a Suspense
<Suspense fallback={<Spinner />}>
  <Perfil userPromise={fetchUser(id)} />
</Suspense>
