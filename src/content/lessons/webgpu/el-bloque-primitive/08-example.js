const device = await adapter.requestDevice({
  requiredFeatures: adapter.features.has('depth-clip-control')
    ? ['depth-clip-control'] : [],
});
