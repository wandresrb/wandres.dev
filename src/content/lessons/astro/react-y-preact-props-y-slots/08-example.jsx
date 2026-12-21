// Dialogo.jsx recibe titulo y pie como props, mas children
export default function Dialogo({ titulo, pie, children }) {
  return (
    <div class="dialogo">
      <header>{titulo}</header>
      <main>{children}</main>
      <footer>{pie}</footer>
    </div>
  );
}
