<Suspense fallback={<Esqueleto />}>
  <ErrorBoundary fallback={<WidgetCaido id="a" />}><WidgetA /></ErrorBoundary>
  <ErrorBoundary fallback={<WidgetCaido id="b" />}><WidgetB /></ErrorBoundary>
</Suspense>;
