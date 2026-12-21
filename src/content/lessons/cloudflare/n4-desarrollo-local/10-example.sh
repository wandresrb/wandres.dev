# arranca dev habilitando el disparador manual del cron
wrangler dev --test-scheduled

# en otra terminal, dispara el evento scheduled
curl "http://localhost:8787/__scheduled"
