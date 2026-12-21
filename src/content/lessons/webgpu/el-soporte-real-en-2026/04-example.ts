// Pide deliberadamente el adaptador de reserva para ver cómo se comporta tu app.
const reserva = await navigator.gpu?.requestAdapter({ forceFallbackAdapter: true });
