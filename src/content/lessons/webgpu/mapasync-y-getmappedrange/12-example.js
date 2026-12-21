if (staging.mapState === 'unmapped') {
  staging.mapAsync(GPUMapMode.READ).then(procesar);
}
