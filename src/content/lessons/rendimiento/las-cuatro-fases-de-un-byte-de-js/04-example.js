if (crossOriginIsolated && performance.measureUserAgentSpecificMemory) {
const r = await performance.measureUserAgentSpecificMemory();
console.log('bytes totales', r.bytes);
console.table(r.breakdown.filter(b => b.bytes > 0));
}
