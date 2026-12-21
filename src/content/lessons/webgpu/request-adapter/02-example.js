const adapter = await navigator.gpu.requestAdapter({
  powerPreference: 'high-performance',
  featureLevel: 'core',
  forceFallbackAdapter: false,
  xrCompatible: false,
});
