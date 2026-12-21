static const struct iio_chan_spec tmp_channels[] = {
        {
                .type = IIO_TEMP,
                /* expone in_temp_raw (propio) e in_temp_scale (compartido por tipo) */
                .info_mask_separate     = BIT(IIO_CHAN_INFO_RAW),
                .info_mask_shared_by_type = BIT(IIO_CHAN_INFO_SCALE),
        },
};
