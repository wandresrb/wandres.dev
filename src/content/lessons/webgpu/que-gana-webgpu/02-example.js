device.addEventListener('uncapturederror', (e) => {
  console.error('[webgpu]', e.error.message);
});
