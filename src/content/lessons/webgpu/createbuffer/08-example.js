function asegurarCapacidad(device, actual, bytesNecesarios, usage, label) {
  if (actual && actual.size >= bytesNecesarios) return actual;
  const nuevo = device.createBuffer({
    label,
    size: Math.max(bytesNecesarios, (actual?.size ?? 256) * 2),
    usage,
  });
  actual?.destroy();
  return nuevo;
}
