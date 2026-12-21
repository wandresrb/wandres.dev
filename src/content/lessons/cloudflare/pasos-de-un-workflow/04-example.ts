// Esperar tres dias sin gastar computo
await step.sleep("periodo de gracia", "3 days");

// O despertar en una fecha exacta
await step.sleepUntil("informe semanal", Date.parse("2026-08-03T09:00:00Z"));
