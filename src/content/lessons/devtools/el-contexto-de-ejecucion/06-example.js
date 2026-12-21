// Donde estoy evaluando ahora mismo
console.log({
  url: location.href,
  esVentanaPrincipal: typeof window !== 'undefined' && window === window.top,
  tieneDocumento: typeof document !== 'undefined',
  origen: origin
});
