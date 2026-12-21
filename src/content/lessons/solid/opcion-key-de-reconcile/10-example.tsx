setState("filas", reconcile(frescas, { key: "id" }));   // identidad explícita
setState("valores", reconcile(nums, { key: null }));    // posicional, primitivos
setState("datos", reconcile(frescos, { merge: true }));  // sin key estable, diff a la hoja
