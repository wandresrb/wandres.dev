let contador = 0;
const uid = () => `g${(++contador).toString(36)}`;

function grafico() {
  const id = uid();
  return `
    <svg viewBox="0 0 100 60">
      <defs><linearGradient id="${id}">
        <stop offset="0" stop-color="#89b4fa"/><stop offset="1" stop-color="#f38ba8"/>
      </linearGradient></defs>
      <rect width="100" height="60" fill="url(#${id})"/>
    </svg>`;
}
