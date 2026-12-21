build/legacy.o: CFLAGS := $(CFLAGS) -Wno-conversion
debug: CFLAGS += -fsanitize=address,undefined -Og
