# simula el trigger de las 08:00 (0 8 * * *); el espacio se codifica como +
curl "http://localhost:8787/__scheduled?cron=0+8+*+*+*"
