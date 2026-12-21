// React (render prop)
<Mouse>{(pos) => <Cursor at={pos} />}</Mouse>

// Solid (hijo como funcion), identico en espiritu
<Mouse>{(pos) => <Cursor at={pos()} />}</Mouse>

// Vue (scoped slot), en su plantilla:
// <Mouse v-slot="pos"><Cursor :at="pos" /></Mouse>
