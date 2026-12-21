const resueltos = children(() => props.children);
// MAL: el mismo nodo no puede estar en dos sitios a la vez
return <><div>{resueltos()}</div><aside>{resueltos()}</aside></>;
