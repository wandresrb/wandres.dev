/* dispara dentro de 250 ms a partir de ahora */
mod_timer(&dev->watchdog, jiffies + msecs_to_jiffies(250));
