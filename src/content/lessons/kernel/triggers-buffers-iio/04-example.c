struct accel_state {
        struct regmap *regmap;
        struct mutex   lock;
        /* buffer del escaneo: 3 ejes de 16 bits + timestamp de 64 bits.
         * El timestamp debe quedar alineado a 8 bytes. */
        struct {
                s16          channels[3];
                aligned_s64  timestamp;
        } scan __aligned(IIO_DMA_MINALIGN);
};

static irqreturn_t accel_trigger_handler(int irq, void *p)
{
        struct iio_poll_func *pf = p;
        struct iio_dev *indio_dev = pf->indio_dev;
        struct accel_state *st = iio_priv(indio_dev);
        int ret;

        mutex_lock(&st->lock);
        /* lee los 3 registros de salida de golpe (regmap de 16 bits) */
        ret = regmap_bulk_read(st->regmap, ACCEL_REG_XOUT,
                               st->scan.channels,
                               ARRAY_SIZE(st->scan.channels));
        mutex_unlock(&st->lock);
        if (ret)
                goto done;

        iio_push_to_buffers_with_timestamp(indio_dev, &st->scan,
                                           iio_get_time_ns(indio_dev));
done:
        /* imprescindible: avisa al nucleo de que este disparo termino */
        iio_trigger_notify_done(indio_dev->trig);
        return IRQ_HANDLED;
}
