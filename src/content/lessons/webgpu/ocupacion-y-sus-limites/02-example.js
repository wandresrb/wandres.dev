const adapter = await navigator.gpu.requestAdapter();
const info = adapter.info;              // tambien accesible como device.adapterInfo
console.log(info.vendor, info.architecture);
console.log(info.subgroupMinSize, info.subgroupMaxSize);

const device = await adapter.requestDevice({
  requiredFeatures: adapter.features.has('timestamp-query') ? ['timestamp-query'] : [],
});
