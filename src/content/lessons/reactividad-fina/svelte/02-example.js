let contador = $state(0);
let doble = $derived(contador * 2);

$effect(() => { console.log(doble); });

contador++;      // esto propaga
