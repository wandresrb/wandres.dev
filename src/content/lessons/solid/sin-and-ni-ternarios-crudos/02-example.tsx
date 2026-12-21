// BUG clasico: si carrito().length es 0, aparece un "0" suelto en pantalla
<div>{carrito().length && <Badge n={carrito().length} />}</div>
