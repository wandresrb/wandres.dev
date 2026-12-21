// Un único Suspense cubre el chunk del componente y los datos que pide al montarse.
const Editor = lazy(() => import("./Editor"));

<Suspense fallback={<Esqueleto />}>
  <Editor documentoId={id()} /> {/* el chunk viaja mientras cargan sus datos */}
</Suspense>;
