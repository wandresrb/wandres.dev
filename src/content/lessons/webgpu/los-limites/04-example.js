const modesto = new URLSearchParams(location.search).has('minimos');
const device = await adapter.requestDevice({
  requiredLimits: modesto ? {} : limitesRecortados(adapter, deseados),
});
