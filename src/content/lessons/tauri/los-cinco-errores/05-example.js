await invoke('abrir', { filePath: '/tmp/x' });   // ✓
await invoke('abrir', { file_path: '/tmp/x' });  // ✗ no llega
