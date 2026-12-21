watch(fuente, hacer);                          // pre, antes del render
watch(fuente, medir, { flush: 'post' });       // post, con el DOM ya actualizado
watchEffect(reaccionar, { flush: 'sync' });    // sincrono, sin agrupar
