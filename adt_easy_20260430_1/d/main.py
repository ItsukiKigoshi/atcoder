import numpy as np
def main():
    b = int(input())
    a = 1
    # bを-x乗して1より小さくなるようなx?
    while a <= np.sqrt(b):
        if a**a == b:
            print(a)
            break
        a += 1
    else: 
        print(-1)


if __name__ == "__main__":
    main()
