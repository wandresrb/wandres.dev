// "named slots" en Solid: solo props con JSX
function Layout(props: { header: JSX.Element; children: JSX.Element }) {
  return (
    <>
      <header>{props.header}</header>
      <main>{props.children}</main>
    </>
  );
}

// uso
<Layout header={<h1>Panel</h1>}>Cuerpo de la pagina</Layout>;
