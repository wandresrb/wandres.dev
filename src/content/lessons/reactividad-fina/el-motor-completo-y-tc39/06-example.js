import { Signal } from 'signal-polyfill';

const contador = new Signal.State(0);
const doble = new Signal.Computed(() => contador.get() * 2);

contador.set(5);
doble.get();      // 10, calculado perezosamente
