.PHONY: all clean test install

all: prog

clean:
	rm -f *.o *.d prog

test: prog
	./prog --autotest
