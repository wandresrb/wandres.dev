static int tmp_read_raw(struct iio_dev *indio_dev,
                        struct iio_chan_spec const *chan,
                        int *val, int *val2, long mask)
{
        struct tmp_state *st = iio_priv(indio_dev);
        int ret;

        switch (mask) {
        case IIO_CHAN_INFO_RAW:
                mutex_lock(&st->lock);
                ret = i2c_smbus_read_word_swapped(st->client, TMP_REG_TEMP);
                mutex_unlock(&st->lock);
                if (ret < 0)
                        return ret;
                /* registro de 16 bits, dato en los 12 altos, con signo */
                *val = sign_extend32(ret >> 4, 11);
                return IIO_VAL_INT;

        case IIO_CHAN_INFO_SCALE:
                /* 0.0625 C por cuenta = 62.5 milesimas de grado */
                *val  = 62;
                *val2 = 500000;
                return IIO_VAL_INT_PLUS_MICRO;

        default:
                return -EINVAL;
        }
}
