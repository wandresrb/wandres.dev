import { EventEmitter } from "node:events";

const bus = new EventEmitter();
bus.on("pedido", (id: number) => console.log("procesa", id));
bus.once("arranque", () => console.log("solo la primera vez"));

bus.emit("arranque"); // dispara
bus.emit("arranque"); // ya no dispara: era once
bus.emit("pedido", 42);
