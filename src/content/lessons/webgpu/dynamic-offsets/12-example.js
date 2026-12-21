// Con alineación real de 64: paso 128, sin relleno. Mismo código.
const paso = Math.ceil(TAM / device.limits.minUniformBufferOffsetAlignment)
           * device.limits.minUniformBufferOffsetAlignment;
