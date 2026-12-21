// la seguridad vive en el servidor, no en el ocultado de UI
const getPanel = query(async () => {
  "use server";
  const usuario = await requireUser();   // lanza o redirige si no hay sesion
  return db.panel.forUser(usuario.id);
}, "panel");

// src/app.tsx: la sesion nace en la raiz, una instancia por peticion
export default function App() {
  return (
    <Router root={(props) => (
      <SesionProvider>
        <Suspense>{props.children}</Suspense>
      </SesionProvider>
    )}>
      <FileRoutes />
    </Router>
  );
}
