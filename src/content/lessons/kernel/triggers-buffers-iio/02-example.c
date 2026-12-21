#include <linux/iio/iio.h>
#include <linux/iio/buffer.h>
#include <linux/iio/trigger_consumer.h>
#include <linux/iio/triggered_buffer.h>

#define ACCEL_SCAN_X   0
#define ACCEL_SCAN_Y   1
#define ACCEL_SCAN_Z   2
#define ACCEL_SCAN_TS  3

#define ACCEL_CHAN(axis, idx) {                                      \
        .type = IIO_ACCEL,                                           \
        .modified = 1,                                              \
        .channel2 = IIO_MOD_##axis,                                 \
        .info_mask_separate = BIT(IIO_CHAN_INFO_RAW),              \
        .info_mask_shared_by_type = BIT(IIO_CHAN_INFO_SCALE),     \
        .scan_index = (idx),                                        \
        .scan_type = {                                             \
                .sign = 's',                                       \
                .realbits = 16,                                    \
                .storagebits = 16,                                 \
                .endianness = IIO_LE,                              \
        },                                                         \
}

static const struct iio_chan_spec accel_channels[] = {
        ACCEL_CHAN(X, ACCEL_SCAN_X),
        ACCEL_CHAN(Y, ACCEL_SCAN_Y),
        ACCEL_CHAN(Z, ACCEL_SCAN_Z),
        IIO_CHAN_SOFT_TIMESTAMP(ACCEL_SCAN_TS),
};
