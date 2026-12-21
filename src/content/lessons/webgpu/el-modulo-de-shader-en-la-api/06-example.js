device.addEventListener('uncapturederror', (e) => {
  console.error('WebGPU sin capturar:', e.error.message);
});
