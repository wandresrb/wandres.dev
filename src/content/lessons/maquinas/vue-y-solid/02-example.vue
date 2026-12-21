<script setup lang="ts">
import { useMachine } from "@xstate/vue";
import { maquinaBusqueda } from "./maquina";

const { snapshot, send } = useMachine(maquinaBusqueda);
</script>

<template>
  <button v-if="snapshot.matches('inactivo')" @click="send({ type: 'BUSCAR' })">Buscar</button>
  <Spinner v-else-if="snapshot.matches('cargando')" />
  <ul v-else-if="snapshot.matches('listo')">
    <li v-for="r in snapshot.context.resultados" :key="r">{{ r }}</li>
  </ul>
</template>
