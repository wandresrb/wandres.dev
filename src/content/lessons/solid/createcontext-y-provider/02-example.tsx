// Sin contexto: el tema cruza niveles que no lo usan, solo para llegar al Boton
<Barra tema={tema}>
  <Menu tema={tema}>
    <Boton tema={tema} /> {/* por fin alguien lo usa */}
  </Menu>
</Barra>;
