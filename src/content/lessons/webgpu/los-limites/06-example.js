console.table(Object.fromEntries(
Object.keys(Object.getPrototypeOf(device.limits))
    .map((k) => [k, device.limits[k]])
    .filter(([, v]) => typeof v === 'number')
));
