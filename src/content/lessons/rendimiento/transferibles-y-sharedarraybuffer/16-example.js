if (crossOriginIsolated && performance.measureUserAgentSpecificMemory) {
const r = await performance.measureUserAgentSpecificMemory();
console.log('total MB', (r.bytes / 1024 / 1024).toFixed(1));
console.table(r.breakdown.filter((b) => b.bytes > 0));
}
