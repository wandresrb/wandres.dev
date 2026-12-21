const navegando = useIsRouting();
// clase que atenua el detalle mientras se navega, sin quitar el contenido viejo
<main classList={{ cargando: navegando() }}>{props.children}</main>
