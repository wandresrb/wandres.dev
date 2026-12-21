// Vue: reactividad por proxy; en Vapor mode, sin virtual DOM
import { ref, computed } from "vue";
const n = ref(0);
const doble = computed(() => n.value * 2);
