// Puerta 1: la File System Access API. Exige gesto del usuario y permiso.
const [elegido] = await window.showOpenFilePicker();

// Puerta 2: OPFS. Ni gesto, ni diálogo, ni permiso.
const raiz = await navigator.storage.getDirectory();

raiz.kind;                                   // 'directory'
raiz.name;                                   // '' — la raíz no tiene nombre
elegido instanceof FileSystemFileHandle;     // true
