function Box(props) {
  const [propio, resto] = splitProps(props, ["as", "children"]);
  const Tag = () => propio.as ?? "div";
  return <Dynamic component={Tag()} {...resto}>{propio.children}</Dynamic>;
}
