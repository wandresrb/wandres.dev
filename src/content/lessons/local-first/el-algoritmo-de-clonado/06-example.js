structuredClone(() => 1);          // DataCloneError: las funciones no cruzan
structuredClone(Symbol('x'));      // DataCloneError
structuredClone(new WeakMap());    // DataCloneError
structuredClone(document.body);    // DataCloneError
