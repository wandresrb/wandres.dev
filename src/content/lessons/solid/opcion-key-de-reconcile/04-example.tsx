import { reconcile } from "solid-js/store";

setState("filas", reconcile(frescas));                  // empareja por la propiedad id
setState("filas", reconcile(frescas, { key: "uuid" })); // empareja por uuid
setState("filas", reconcile(frescas, { key: "sku" }));  // empareja por sku
